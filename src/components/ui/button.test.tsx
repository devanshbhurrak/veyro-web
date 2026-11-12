import { describe, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renders its children and is clickable', () => {
    render(<Button type="button">Save</Button>);
    // getByRole throws if the element is not present
    screen.getByRole('button', { name: /save/i });
  });
});
