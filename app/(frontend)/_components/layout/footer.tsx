export default function Footer() {
  return (
    <footer className="border-t border-border mt-16">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} Nozola. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-sm text-muted">
          <a href="/" className="hover:text-foreground">Discover</a>
          <a href="/owner/places" className="hover:text-foreground">List your venue</a>
        </div>
      </div>
    </footer>
  );
}
