import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Link {
  id: number;
  name: string;
  url: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  segment_template?: string | null;
}

type NoticeType = 'success' | 'warning' | 'error' | 'info';

interface Notice {
  type: NoticeType;
  title?: string;
  description?: string;
}

interface LinksContextType {
  links: Link[];
  loading: boolean;
  error: string | null;
  fetchLinks: () => Promise<void>;
  createLink: (name: string, url: string, segment_template?: string | null) => Promise<void>;
  updateLink: (id: number, url: string, segment_template?: string | null) => Promise<void>;
  deleteLink: (id: number) => Promise<void>;
  notice: Notice | null;
  clearNotice: () => void;
}

const LinksContext = createContext<LinksContextType | undefined>(undefined);

export function LinksProvider({ children }: { children: ReactNode }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/links');
      if (!response.ok) {
        throw new Error('Failed to fetch links');
      }
      const data = await response.json();
      setLinks(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      console.error('Error fetching links:', err);
      setNotice({ type: 'error', title: 'Failed to fetch links', description: err instanceof Error ? err.message : undefined });
    } finally {
      setLoading(false);
    }
  };

  const createLink = async (name: string, url: string, segment_template?: string | null) => {
    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, url, segment_template: segment_template ?? null }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create link');
      }

      const newLink = await response.json();
      setLinks((prevLinks) => [...prevLinks, newLink]);
      setNotice({ type: 'success', title: 'Link created', description: `go/${name} created successfully.` });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      setNotice({ type: 'error', title: 'Failed to create link', description: errorMessage });
      throw err;
    }
  };

  const updateLink = async (id: number, url: string, segment_template?: string | null) => {
    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, segment_template: segment_template ?? undefined }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update link');
      }

      const updatedLink = await response.json();
      setLinks((prevLinks) =>
        prevLinks.map((link) => (link.id === id ? updatedLink : link))
      );
      setNotice({ type: 'success', title: 'Link updated', description: 'Link updated successfully.' });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      setNotice({ type: 'error', title: 'Failed to update link', description: errorMessage });
      throw err;
    }
  };

  const deleteLink = async (id: number) => {
    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete link');
      }

      setLinks((prevLinks) => prevLinks.filter((link) => link.id !== id));
      setNotice({ type: 'success', title: 'Link deleted', description: 'Link deleted successfully.' });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      setNotice({ type: 'error', title: 'Failed to delete link', description: errorMessage });
      throw err;
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  // Auto-dismiss success notices after 4 seconds
  useEffect(() => {
    if (notice?.type === 'success') {
      const id = setTimeout(() => setNotice(null), 4000);
      return () => clearTimeout(id);
    }
  }, [notice]);

  return (
    <LinksContext.Provider
      value={{
        links,
        loading,
        error,
        fetchLinks,
        createLink,
        updateLink,
        deleteLink,
        notice,
        clearNotice: () => setNotice(null),
      }}
    >
      {children}
    </LinksContext.Provider>
  );
}

export function useLinks() {
  const context = useContext(LinksContext);
  if (context === undefined) {
    throw new Error('useLinks must be used within a LinksProvider');
  }
  return context;
}
