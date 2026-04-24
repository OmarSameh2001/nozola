import { NonProtectedRoute } from "../../_components/utils/protected/protected";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NonProtectedRoute>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </NonProtectedRoute>
  );
}
