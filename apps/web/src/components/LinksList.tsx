import { useEffect, useMemo, useState } from "react";
import { useLinks } from "../context/LinksContext";
import EditLinkModal from "./EditLinkModal";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { ArrowTurnDownRightIcon } from "@heroicons/react/24/solid";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/20/solid";
import ConfirmDialog from "./common/ConfirmDialog";

interface Link {
  id: number;
  name: string;
  url: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  segment_template?: string | null;
}

export default function LinksList() {
  const { links, loading, error, deleteLink } = useLinks();
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [query, setQuery] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<Link | null>(null);

  const filteredLinks = useMemo(() => {
    if (!query.trim()) return links;
    const q = query.toLowerCase();
    return links.filter((l) =>
      [l.name, l.url, l.created_by].some((v) =>
        (v || "").toLowerCase().includes(q)
      )
    );
  }, [links, query]);

  const total = filteredLinks.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // Clamp page if data changes
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // Reset to first page on query change
  useEffect(() => {
    setPage(1);
  }, [query]);

  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(total, startIndex + pageSize);
  const displayedLinks = useMemo(
    () => filteredLinks.slice(startIndex, startIndex + pageSize),
    [filteredLinks, startIndex, pageSize]
  );

  function pageItems(): (number | "...")[] {
    const items: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
      return items;
    }
    // Always show first and last, center around current
    const add = (n: number) => items.push(n);
    const left = Math.max(2, page - 1);
    const right = Math.min(totalPages - 1, page + 1);
    add(1);
    if (left > 2) items.push("...");
    for (let i = left; i <= right; i++) add(i);
    if (right < totalPages - 1) items.push("...");
    add(totalPages);
    return items;
  }

  const handleEdit = (link: Link) => {
    setEditingLink(link);
    setIsModalOpen(true);
  };

  const requestDelete = (link: Link) => {
    setConfirmTarget(link);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      await deleteLink(confirmTarget.id);
    } catch (error) {
      console.error("Error deleting link:", error);
    } finally {
      setConfirmOpen(false);
      setConfirmTarget(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLink(null);
  };

  if (loading) {
    return (
      <div className="mt-32 text-center">
        <div
          className="inline-block h-8 w-8 animate-spin text-indigo-500 rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"
          role="status"
        >
          <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
            Loading...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <h3 className="leading-[36px] text-2xl font-semibold text-gray-900 dark:text-white">
          Links
        </h3>
        <div className="w-full max-w-sm">
          <div className="mt-2 grid grid-cols-1">
            <input
              id="search"
              name="search"
              type="search"
              placeholder="Search existing links..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="col-start-1 row-start-1 block w-full rounded-md bg-white py-1.5 pr-3 pl-10 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:pl-9 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
            />
            <MagnifyingGlassIcon
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1 ml-3 size-5 self-center text-gray-400 sm:size-4 dark:text-gray-500"
            />
          </div>
        </div>
      </div>
      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg dark:ring-white/10">
              <table className="min-w-full table-fixed divide-y divide-gray-300 dark:divide-white/10">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th
                      scope="col"
                      className="w-[40px] pl-4 pr-3 py-3.5 text-left text-sm font-semibold text-gray-900 sm:pl-6 dark:text-white"
                    >
                      <span className="sr-only">Has segment</span>
                    </th>
                    <th
                      scope="col"
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6 dark:text-white"
                    >
                      Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      URL
                    </th>
                    <th
                      scope="col"
                      className="w-[150px] px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Created By
                    </th>
                    <th
                      scope="col"
                      className="w-[100px] px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Created At
                    </th>
                    <th
                      scope="col"
                      className="w-[140px] relative py-3.5 pl-3 pr-4 sm:pr-6"
                    >
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-white/10 dark:bg-gray-800">
                  {total === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No links found. Create one above.
                      </td>
                    </tr>
                  ) : (
                    displayedLinks.map((link) => (
                      <tr key={link.id}>
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                          {link.segment_template ? (
                            <ArrowTurnDownRightIcon
                              className="h-5 w-5 text-indigo-500 dark:text-indigo-400"
                              aria-label="This link accepts a segment"
                              title="This link accepts a segment"
                            />
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 dark:text-white">
                          <a
                            href={`/go/${link.name}`}
                            title={`go/${link.name}`}
                            className="block truncate text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            go/{link.name}
                          </a>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={link.url}
                            className="block truncate text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                          >
                            {link.url}
                          </a>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 truncate">
                          {link.created_by}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(link.created_at).toLocaleDateString()}
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <button
                            onClick={() => handleEdit(link)}
                            className="inline-flex items-center text-indigo-600 hover:text-indigo-900 mr-4 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            <PencilIcon className="h-4 w-4 mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => requestDelete(link)}
                            className="inline-flex items-center text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <TrashIcon className="h-4 w-4 mr-1" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {/* Pagination footer */}
      <div className="mt-4 flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 dark:border-white/10 dark:bg-transparent">
        <div className="flex flex-1 justify-between sm:hidden">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              <span className="font-medium">
                {total === 0 ? 0 : startIndex + 1}
              </span>{" "}
              to <span className="font-medium">{endIndex}</span> of{" "}
              <span className="font-medium">{total}</span> results
            </p>
          </div>
          <div>
            <nav
              aria-label="Pagination"
              className="isolate inline-flex -space-x-px rounded-md shadow-xs dark:shadow-none"
            >
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 dark:inset-ring-gray-700 dark:hover:bg-white/5"
              >
                <span className="sr-only">Previous</span>
                <ChevronLeftIcon aria-hidden className="size-5" />
              </button>
              {pageItems().map((p, idx) =>
                p === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 inset-ring inset-ring-gray-300 focus:outline-offset-0 dark:text-gray-400 dark:inset-ring-gray-700"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p as number)}
                    aria-current={p === page ? "page" : undefined}
                    className={[
                      p === page
                        ? "relative z-10 inline-flex items-center bg-indigo-600 px-4 py-2 text-sm font-semibold text-white focus:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:focus-visible:outline-indigo-500"
                        : "relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 inset-ring inset-ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 dark:text-gray-200 dark:inset-ring-gray-700 dark:hover:bg-white/5",
                    ].join(" ")}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 dark:inset-ring-gray-700 dark:hover:bg-white/5"
              >
                <span className="sr-only">Next</span>
                <ChevronRightIcon aria-hidden className="size-5" />
              </button>
            </nav>
          </div>
        </div>
      </div>
      {editingLink && (
        <EditLinkModal
          link={editingLink}
          isOpen={isModalOpen}
          onClose={closeModal}
        />
      )}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete link"
        message={
          confirmTarget
            ? `Are you sure you want to delete go/${confirmTarget.name}? This action cannot be undone.`
            : "Are you sure you want to delete this link? This action cannot be undone."
        }
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmTarget(null);
        }}
      />
    </div>
  );
}
