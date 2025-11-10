import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = sessionStorage.getItem('user');
    if (!user) {
      router.push('/auth/masuk'); // Redirect to login if not authenticated
    } else {
      setIsAuthenticated(true); // Set authenticated flag
    }
  }, [router]);

  return isAuthenticated;
};

export default useAuth;
