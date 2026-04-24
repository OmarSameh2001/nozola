import Navbar from "./_components/layout/navbar";
import Footer from "./_components/layout/footer";
import Providers from "./_components/utils/providers";

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </Providers>
  );
}
