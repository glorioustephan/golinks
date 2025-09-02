import { useState, FormEvent, Fragment, useEffect, useRef } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useLinks } from "../context/LinksContext";

interface Link {
  id: number;
  name: string;
  url: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  segment_template?: string | null;
}

interface EditLinkModalProps {
  link: Link;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditLinkModal({
  link,
  isOpen,
  onClose,
}: EditLinkModalProps) {
  const cancelButtonRef = useRef(null);
  const { updateLink } = useLinks();
  const [url, setUrl] = useState(link?.url || "");
  const [segmentTemplate, setSegmentTemplate] = useState<
    string | null | undefined
  >(link?.segment_template ?? undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setUrl(link?.url || "");
    setSegmentTemplate(link?.segment_template ?? undefined);
  }, [link]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!url) return;

    try {
      setIsSubmitting(true);
      await updateLink(link.id, url, segmentTemplate);
      onClose();
    } catch (error) {
      console.error("Error updating link:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 opacity-80 transition-opacity dark:bg-gray-900 dark:bg-opacity-75" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end backdrop-blur-xs justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6 dark:bg-gray-800">
                <div className="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
                  <button
                    type="button"
                    className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-gray-800 dark:text-gray-500 dark:hover:text-gray-400 dark:focus:ring-offset-gray-800"
                    onClick={onClose}
                  >
                    <span className="sr-only">Close</span>
                    <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <Dialog.Title
                      as="h3"
                      className="text-base font-semibold leading-6 text-gray-900 dark:text-white"
                    >
                      Edit Link: go/{link.name}
                    </Dialog.Title>
                    <div className="mt-4">
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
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

                        {typeof segmentTemplate !== "undefined" ? (
                          <div>
                            <div className="flex items-center justify-between">
                              <label
                                htmlFor="segment-template"
                                className="block text-sm font-medium leading-6 text-gray-900 dark:text-white"
                              >
                                Segment URL template
                              </label>
                              <button
                                type="button"
                                onClick={() => setSegmentTemplate(null)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:text-red-400 dark:hover:text-red-300"
                                aria-label="Remove segment template"
                                title="Remove segment template"
                              >
                                <TrashIcon className="h-4 w-4" /> Remove
                              </button>
                            </div>
                            <div className="mt-2">
                              <input
                                id="segment-template"
                                name="segment-template"
                                type="url"
                                value={segmentTemplate ?? ""}
                                onChange={(e) =>
                                  setSegmentTemplate(e.target.value)
                                }
                                className="block w-full rounded-md border-0 px-3 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500 focus:outline-none"
                                placeholder="https://link-to-resource.com/{segment}"
                              />
                            </div>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Use {"{segment}"} where the value should be
                              interpolated.
                            </p>
                          </div>
                        ) : (
                          <div>
                            <button
                              type="button"
                              onClick={() => setSegmentTemplate("")}
                              className="rounded-md border border-gray-300 px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-white/10 dark:text-white/80 dark:hover:bg-white/5"
                            >
                              Add segment template
                            </button>
                          </div>
                        )}
                        <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                          <button
                            type="submit"
                            disabled={isSubmitting || !url}
                            className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                          >
                            {isSubmitting ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            className="mt-3 mr-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto dark:bg-gray-700 dark:text-white dark:ring-white/10 dark:hover:bg-gray-600"
                            onClick={onClose}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
