import { Route, Routes } from 'react-router-dom';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import * as catalogueApi from '@/modules/catalogue/api/catalogue.api';
import type { CatalogueItem } from '@/modules/catalogue/types/catalogue.types';
import { CatalogueItemsListPage } from '@/modules/catalogue/pages/catalogue-items-list-page';
import { CatalogueItemDetailPage } from '@/modules/catalogue/pages/catalogue-item-detail-page';
import { CatalogueItemFormPage } from '@/modules/catalogue/pages/catalogue-item-form-page';

vi.mock('@/modules/auth/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'user-1' } }),
}));

vi.mock('@/modules/workspaces/hooks/use-workspace-setup', () => ({
  useWorkspaceSetup: () => ({
    workspace: { id: 'tenant-1', name: 'Asha Traders' },
    company: { id: 'company-1', trade_name: 'Asha Traders Pvt Ltd' },
  }),
}));

vi.mock('@/modules/catalogue/api/catalogue.api', () => ({
  listCatalogueItems: vi.fn(),
  getCatalogueItem: vi.fn(),
  createCatalogueItem: vi.fn(),
  updateCatalogueItem: vi.fn(),
  archiveCatalogueItem: vi.fn(),
  reactivateCatalogueItem: vi.fn(),
  listCatalogueCategories: vi.fn(),
  listCatalogueUnits: vi.fn(),
  createCatalogueCategory: vi.fn(),
  createCatalogueUnit: vi.fn(),
}));

const listItemsMock = vi.mocked(catalogueApi.listCatalogueItems);
const getItemMock = vi.mocked(catalogueApi.getCatalogueItem);
const createItemMock = vi.mocked(catalogueApi.createCatalogueItem);
const updateItemMock = vi.mocked(catalogueApi.updateCatalogueItem);
const archiveItemMock = vi.mocked(catalogueApi.archiveCatalogueItem);
const reactivateItemMock = vi.mocked(catalogueApi.reactivateCatalogueItem);
const categoriesMock = vi.mocked(catalogueApi.listCatalogueCategories);
const unitsMock = vi.mocked(catalogueApi.listCatalogueUnits);

const item: CatalogueItem = {
  id: '11111111-1111-4111-8111-111111111111',
  tenantId: 'tenant-1',
  companyId: 'company-1',
  itemType: 'goods',
  sku: 'ITEM-001',
  name: 'Desk',
  description: null,
  categoryId: null,
  baseUnitId: '22222222-2222-4222-8222-222222222222',
  hsnSacCode: null,
  isSellable: true,
  isPurchasable: true,
  status: 'active',
  createdAt: '2026-11-17T00:00:00Z',
  updatedAt: '2026-11-17T00:00:00Z',
  rowVersion: 3,
};

beforeEach(() => {
  vi.clearAllMocks();
  categoriesMock.mockResolvedValue([]);
  unitsMock.mockResolvedValue([
    {
      id: item.baseUnitId,
      unitCode: 'PCS',
      name: 'Pieces',
      symbol: 'pcs',
      precisionScale: 0,
      isSystemSeed: true,
      status: 'active',
    },
  ]);
});

describe('catalogue pages', () => {
  it('loads a company-scoped item list and displays item names and status', async () => {
    listItemsMock.mockResolvedValue({ items: [item], total: 1 });

    renderWithProviders(<CatalogueItemsListPage />, { route: '/app/items' });

    const itemLinks = await screen.findAllByRole('link', { name: 'Desk' });
    expect(itemLinks[0]).toHaveAttribute('href', `/app/items/${item.id}`);
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
    expect(listItemsMock).toHaveBeenCalledWith(
      'tenant-1',
      'company-1',
      expect.objectContaining({ page: 1, pageSize: 20, status: 'active' })
    );
  });

  it('submits the supported create payload and omits rate values', async () => {
    createItemMock.mockResolvedValue(item);
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/app/items/new" element={<CatalogueItemFormPage mode="create" />} />
        <Route path="/app/items/:itemId" element={<div>catalogue detail destination</div>} />
      </Routes>,
      { route: '/app/items/new' }
    );

    await user.type(screen.getByLabelText('Name'), 'Desk');
    await user.selectOptions(screen.getByLabelText('Base unit'), item.baseUnitId);
    await user.click(screen.getByRole('button', { name: 'Add item' }));

    expect(await screen.findByText('catalogue detail destination')).toBeInTheDocument();
    await waitFor(() =>
      expect(createItemMock).toHaveBeenCalledWith(
        'tenant-1',
        'company-1',
        expect.objectContaining({
          item_type: 'goods',
          name: 'Desk',
          base_unit_id: item.baseUnitId,
          is_sellable: true,
          is_purchasable: true,
        })
      )
    );
    expect(createItemMock.mock.calls[0]?.[2]).not.toHaveProperty('default_sales_rate');
  });

  it('requires an active base unit before creating an item', async () => {
    const user = userEvent.setup();

    renderWithProviders(<CatalogueItemFormPage mode="create" />, { route: '/app/items/new' });
    await user.type(screen.getByLabelText('Name'), 'Desk');
    await user.click(screen.getByRole('button', { name: 'Add item' }));

    expect(await screen.findByText('Choose a unit of measure.')).toBeInTheDocument();
    expect(createItemMock).not.toHaveBeenCalled();
  });

  it('renders P0 detail fields without inventory tracking and archives with row version', async () => {
    const user = userEvent.setup();
    getItemMock.mockResolvedValue(item);
    archiveItemMock.mockResolvedValue({ ...item, status: 'archived', rowVersion: 4 });

    renderWithProviders(
      <Routes>
        <Route path="/app/items/:itemId" element={<CatalogueItemDetailPage />} />
      </Routes>,
      { route: `/app/items/${item.id}` }
    );

    expect(await screen.findByRole('heading', { name: 'Desk' })).toBeInTheDocument();
    expect(screen.getByText('Available for sale')).toBeInTheDocument();
    expect(screen.queryByText('Inventory tracking')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Archive' }));
    const archiveButtons = await screen.findAllByRole('button', { name: 'Archive' });
    await user.click(archiveButtons[archiveButtons.length - 1]!);

    await waitFor(() =>
      expect(archiveItemMock).toHaveBeenCalledWith('tenant-1', 'company-1', item.id, 3)
    );
  });

  it('restores an archived item with its current row version', async () => {
    const user = userEvent.setup();
    const archived = { ...item, status: 'archived' as const, rowVersion: 6 };
    getItemMock.mockResolvedValue(archived);
    reactivateItemMock.mockResolvedValue({ ...item, rowVersion: 7 });

    renderWithProviders(
      <Routes>
        <Route path="/app/items/:itemId" element={<CatalogueItemDetailPage />} />
      </Routes>,
      { route: `/app/items/${item.id}` }
    );

    await user.click(await screen.findByRole('button', { name: 'Restore' }));
    await waitFor(() =>
      expect(reactivateItemMock).toHaveBeenCalledWith('tenant-1', 'company-1', item.id, 6)
    );
  });

  it('updates mutable fields with the loaded row version and no inventory field', async () => {
    const user = userEvent.setup();
    getItemMock.mockResolvedValue(item);
    updateItemMock.mockResolvedValue({ ...item, name: 'Desk Pro', rowVersion: 4 });

    renderWithProviders(
      <Routes>
        <Route path="/app/items/:itemId/edit" element={<CatalogueItemFormPage mode="edit" />} />
        <Route path="/app/items/:itemId" element={<div>catalogue detail destination</div>} />
      </Routes>,
      { route: `/app/items/${item.id}/edit` }
    );

    const name = await screen.findByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Desk Pro');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(updateItemMock).toHaveBeenCalled());
    const payload = updateItemMock.mock.calls[0]?.[3];
    expect(payload).toMatchObject({ name: 'Desk Pro', row_version: 3 });
    expect(payload).not.toHaveProperty('track_inventory');
  });
});
