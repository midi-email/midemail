import React from 'react'
import {
  HardDrive,
  Layers,
  Sparkles,
  Search,
  Grid3x3,
  List,
  CloudUpload,
  Image,
  Video,
  File,
  Eye,
  PencilLine,
  Trash2,
  Plus,
  FolderPlus,
  ImagePlus,
} from 'lucide-react'

const MEDIA_ITEMS = [
  { name: 'product-photo.jpg', type: 'JPG', Icon: Image, bg: 'bg-blue-50' },
  { name: 'promotional-video.mp4', type: 'MP4', Icon: Video, bg: 'bg-purple-50' },
  { name: 'logo-transparent.png', type: 'PNG', Icon: Image, bg: 'bg-blue-50' },
  { name: 'brochure.pdf', type: 'PDF', Icon: File, bg: 'bg-red-50' },
  { name: 'team-photo.jpg', type: 'JPG', Icon: Image, bg: 'bg-blue-50', isNew: true },
  { name: 'tutorial.mov', type: 'MOV', Icon: Video, bg: 'bg-purple-50' },
  { name: 'icon-set.png', type: 'PNG', Icon: Image, bg: 'bg-blue-50' },
  { name: 'contract.doc', type: 'DOC', Icon: File, bg: 'bg-red-50' },
]

const MediaLibraryFeature = () => {
  return (
    <section className="py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left: Text content */}
          <div className="order-2 lg:order-1">
            <div className="mb-6 inline-flex rounded-full bg-indigo-100 p-3 text-indigo-600">
              <ImagePlus className="h-8 w-8" />
            </div>
            <h2 className="font-bold text-white text-2xl sm:text-3xl lg:text-4xl">
              Integrated Media Library
            </h2>
            <p className="mt-4 text-blue-100">
              Organize images, videos, and documents in one place. Our media library integrates seamlessly with your pages and content, so you can reuse assets and keep your site consistent.
            </p>
            <ul className="mt-8 space-y-6">
              <li className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                  <CloudUpload className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">Drag & Drop Uploads</h3>
                  <p className="mt-1 text-sm text-blue-100">
                    Upload files by dragging them into the library. Batch uploads and folder support make it easy to add large sets of media.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                  <Layers className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">Intelligent Optimization</h3>
                  <p className="mt-1 text-sm text-blue-100">
                    Images are automatically optimized for the web. Responsive sizes and modern formats keep your site fast without extra work.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Right: Mockup card */}
          <div className="relative order-1 lg:order-2">
            <span className="absolute -top-2 -right-2 z-10 rounded-full bg-indigo-500 px-3 py-1 text-xs font-medium text-white animate-pulse">
              Enhanced Media
            </span>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
              {/* Header */}
              <div className="bg-gradient-to-r from-indigo-50 to-blue-100 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-5 w-5 text-indigo-600" />
                    <span className="font-semibold text-gray-900">Media Library</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                      <Layers className="h-3.5 w-3.5" />
                      28 Files
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      5 New
                    </span>
                  </div>
                </div>
              </div>

              {/* Toolbar */}
              <div className="border-b border-gray-100 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[140px]">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="search"
                      placeholder="Search media..."
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      readOnly
                    />
                  </div>
                  <div className="flex rounded-lg border border-gray-200 p-0.5">
                    {['All', 'Images', 'Videos', 'Files'].map((label) => (
                      <button
                        key={label}
                        type="button"
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${label === 'All' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" aria-label="Grid view">
                      <Grid3x3 className="h-4 w-4" />
                    </button>
                    <button type="button" className="rounded-lg border border-gray-200 p-2 text-gray-400 hover:bg-gray-50" aria-label="List view">
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                  <button type="button" className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700">
                    <CloudUpload className="h-4 w-4" />
                    Upload
                  </button>
                </div>
              </div>

              {/* Grid */}
              <div className="p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                  {MEDIA_ITEMS.map((item) => (
                    <div
                      key={item.name}
                      className="group relative overflow-hidden rounded-lg border border-gray-100 bg-gray-50 transition hover:border-indigo-200"
                    >
                      <div className={`flex aspect-square items-center justify-center ${item.bg}`}>
                        <item.Icon className="h-8 w-8 text-gray-500" />
                      </div>
                      <div className="p-2">
                        <p className="truncate text-xs font-medium text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.type}</p>
                      </div>
                      {item.isNew && (
                        <span className="absolute right-1.5 top-1.5 rounded bg-green-500 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          New
                        </span>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center gap-2 bg-gray-900/60 opacity-0 transition group-hover:opacity-100">
                        <button type="button" className="rounded-full bg-white p-2 text-gray-700 shadow hover:bg-gray-100" aria-label="View">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button type="button" className="rounded-full bg-white p-2 text-gray-700 shadow hover:bg-gray-100" aria-label="Edit">
                          <PencilLine className="h-4 w-4" />
                        </button>
                        <button type="button" className="rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50" aria-label="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="flex aspect-square flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50/50 text-gray-400 transition hover:border-indigo-300 hover:bg-indigo-50/30 hover:text-indigo-500">
                    <Plus className="h-8 w-8" />
                    <span className="mt-1 text-xs font-medium">Add Media</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-gray-50 px-4 py-3 sm:px-5">
                <span className="text-xs text-gray-600">75% of 1GB storage used</span>
                <button type="button" className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  <FolderPlus className="h-4 w-4" />
                  New Folder
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MediaLibraryFeature
