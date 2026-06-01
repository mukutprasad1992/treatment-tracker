// NOSONAR
import { useEffect } from 'react';
import { checkAuthentication } from '../services/authService';
import { usePathname, useRouter } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname().split("/")[1].toUpperCase();

  useEffect(() => {
    // Check if window is defined (i.e., we're in the browser)
    if (typeof window !== 'undefined') {
      // Check if user is authenticated
      const isAuthenticated = checkAuthentication(); // Implement your authentication check logic

      // If user is not authenticated, redirect to login page
      if (!isAuthenticated && pathname != 'LOGIN') {
        router.push('/login');
      }
    }
  }, [router,pathname]);

  return <>{children}</>;
};

export default ProtectedRoute;
