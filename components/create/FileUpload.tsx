"use client"

import { useRef, useState } from "react"
import { Upload, X } from "lucide-react"
import { validateFile } from "@/lib/utils/fileValidation"

interface FileUploadProps {
  label: string
  hint?: string
  accept?: string
  maxFiles?: number
  maxSizeMB?: number
  multiple?: boolean
  onFiles: (files: File[]) => void
}

export default function FileUpload({
  label,
  hint,
  accept = "image/*,video/*",
  maxFiles = 1,
  maxSizeMB = 25,
  multiple = false,
  onFiles,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previews, setPreviews] = useState<{ name: string; url: string; type: string }[]>([])
  const [error, setError] = useState("")

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || [])
    setError("")

    if (selected.length > maxFiles) {
      setError(`Maximum ${maxFiles} file${maxFiles > 1 ? "s" : ""} allowed.`)
      return
    }

    for (const file of selected) {
      const result = validateFile(file)
      if (!result.valid) {
        setError(result.error || "Invalid file")
        return
      }
    }

    const newPreviews = selected.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type,
    }))

    setPreviews(newPreviews)
    onFiles(selected)

    // Reset input so same file can be re-selected
    if (inputRef.current) inputRef.current.value = ""
  }

  function handleRemove(index: number) {
    const updated = previews.filter((_, i) => i !== index)
    setPreviews(updated)
    if (updated.length === 0) onFiles([])
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-sans font-medium text-[#1a1a1a]">{label}</label>
      {hint && <p className="text-xs font-sans text-[#888]">{hint}</p>}

      <div
        onClick={() => inputRef.current?.click()}
        className="border border-dashed border-[#d4d4d4] p-6 text-center cursor-pointer hover:border-[#1a1a1a] transition-colors"
      >
        <Upload size={18} className="mx-auto mb-2 text-[#aaa]" />
        <p className="font-sans text-sm text-[#888]">
          Click to upload{multiple ? " (multiple)" : ""}
        </p>
        <p className="font-sans text-xs text-[#bbb] mt-1">
          Max {maxSizeMB} MB per file
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {error && <p className="font-sans text-xs text-red-500">{error}</p>}

      {previews.length > 0 && (
        <div className="flex flex-wrap gap-3 mt-2">
          {previews.map((p, i) => (
            <div key={i} className="relative">
              {p.type.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.url}
                  alt={p.name}
                  className="w-20 h-20 object-cover border border-[#e5e5e5]"
                />
              ) : (
                <div className="w-20 h-20 flex items-center justify-center border border-[#e5e5e5] bg-[#f5f5f5]">
                  <span className="font-sans text-xs text-[#888] text-center px-1 leading-tight">
                    {p.name.split(".").pop()?.toUpperCase()}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleRemove(i) }}
                className="absolute -top-1.5 -right-1.5 bg-[#1a1a1a] text-white rounded-full p-0.5"
                aria-label="Remove"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
