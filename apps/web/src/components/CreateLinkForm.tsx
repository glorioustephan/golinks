import { useState, FormEvent } from "react";
import { useLinks } from "../context/LinksContext";

export default function CreateLinkForm() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [hasSegment, setHasSegment] = useState(false);
  const [segmentTemplate, setSegmentTemplate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createLink } = useLinks();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;

    // Normalize segment template
    // If user checked segment but didn't provide a template, default to appending "/{segment}" to the URL
    let seg: string | null | undefined = undefined;
    if (hasSegment) {
      const trimmed = segmentTemplate.trim();
      if (!trimmed) {
        const base = url.trim();
        const defaultTpl = base.endsWith('/') ? `${base}{segment}` : `${base}/{segment}`;
        seg = defaultTpl;
      } else {
        seg = /\{segment\}/.test(trimmed) ? trimmed : `${trimmed}{segment}`;
      }
    }

    try {
      setIsSubmitting(true);
      await createLink(name, url, seg);
      // Reset form
      setName("");
      setUrl("");
      setHasSegment(false);
      setSegmentTemplate("");
    } catch (error) {
      console.error("Error creating link:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl md:col-span-2 dark:bg-gray-800 dark:ring-white/10 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="space-y-12">
          <h2 className="text-xl mb-2 font-semibold leading-7 text-gray-900 dark:text-white">
            Create a new go link
          </h2>
          <p className="my-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
            Create a short, memorable link that redirects to a longer URL.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="md:col-span-1">
              <label
                htmlFor="name"
                className="block text-sm font-medium leading-6 text-gray-900 dark:text-white"
              >
                Link name
              </label>
              <div className="mt-2 flex">
                <div className="flex shrink-0 items-center rounded-l-md bg-white px-3 text-base text-gray-500 outline-1 -outline-offset-1 outline-gray-300 sm:text-sm/6 dark:bg-white/5 dark:text-gray-400 dark:outline-gray-700">
                  go/
                </div>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="-ml-px block w-full grow rounded-r-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-gray-700 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                  placeholder="docs"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="url"
                className="block text-sm font-medium leading-6 text-gray-900 dark:text-white"
              >
                Destination URL
              </label>
              <div className="mt-2">
                <input
                  id="url"
                  name="url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="block w-full rounded-md border-0 px-3 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500 focus:outline-none"
                  placeholder="https://docs.example.com"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <div className="group grid size-4 grid-cols-1">
                  <input
                    id="has-segment"
                    name="has-segment"
                    type="checkbox"
                    checked={hasSegment}
                    onChange={(e) => setHasSegment(e.target.checked)}
                    className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-indigo-600 checked:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-white/10 dark:bg-white/5 dark:checked:border-indigo-500 dark:checked:bg-indigo-500 dark:focus-visible:outline-indigo-500"
                  />
                  <svg
                    fill="none"
                    viewBox="0 0 14 14"
                    className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white"
                  >
                    <path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={hasSegment ? "opacity-100" : "opacity-0"} />
                  </svg>
                </div>
                <label htmlFor="has-segment" className="text-sm text-gray-900 dark:text-white">
                  This link accepts a segment
                </label>
              </div>
              {hasSegment && (
                <div className="mt-4 border-t border-gray-200 pt-4 dark:border-white/10">
                  <label htmlFor="segment-template" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                    Segment URL template
                  </label>
                  <div className="mt-2">
                    <input
                      id="segment-template"
                      name="segment-template"
                      type="url"
                      value={segmentTemplate}
                      onChange={(e) => setSegmentTemplate(e.target.value)}
                      className="block w-full rounded-md border-0 px-3 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500 focus:outline-none"
                      placeholder="https://link-to-resource.com/{segment}"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Use {"{segment}"} where the value should be interpolated.</p>
                </div>
              )}
            </div>

            <div className="md:col-span-2 text-right">
              <button
                type="submit"
                disabled={isSubmitting || !name || !url}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                {isSubmitting ? "Creating..." : "Create Link"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
