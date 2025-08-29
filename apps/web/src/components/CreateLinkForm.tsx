import { useState, FormEvent } from "react";
import { useLinks } from "../context/LinksContext";

export default function CreateLinkForm() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createLink } = useLinks();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;

    try {
      setIsSubmitting(true);
      await createLink(name, url);
      // Reset form
      setName("");
      setUrl("");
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
