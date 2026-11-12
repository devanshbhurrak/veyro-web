export function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-6 sm:p-12">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold">Register</h1>
        <form className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="h-10 w-full rounded-md border border-input px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              className="h-10 w-full rounded-md border border-input px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-10 w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Create account
          </button>
        </form>
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <a href="/login" className="text-brand-600 hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
