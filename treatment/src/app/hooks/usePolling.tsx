import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const usePolling = (url: string, interval: number) => {
  const [data, setData] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return;
        }

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        });

        if (response.ok) {
          const result = await response.json();
          setData(result);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          console.error("Failed to fetch data:", response.statusText);
        }
      } catch (error) {
        console.error("An error occurred:", error);
      }
    };

    const id = setInterval(() => {
      // Using an IIFE to handle async function call within setInterval
      (async () => {
        await fetchData();
      })();
    }, interval);

    // Initial fetch outside of the interval
    (async () => {
      await fetchData();
    })();

    return () => clearInterval(id);
  }, [router,url, interval]);

  return data;
};

export default usePolling;
