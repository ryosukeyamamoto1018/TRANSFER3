"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { projectGenres, learningOutcomes } from "@/lib/mock-data"
import { Search } from "lucide-react"
import { createContext, useContext, useState, type ReactNode } from "react"

interface FilterContextType {
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedGenre: string
  setSelectedGenre: (genre: string) => void
  selectedLO: string
  setSelectedLO: (lo: string) => void
  selectedStatus: string
  setSelectedStatus: (status: string) => void
}

const FilterContext = createContext<FilterContextType | undefined>(undefined)

export function FilterProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("all")
  const [selectedLO, setSelectedLO] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")

  return (
    <FilterContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        selectedGenre,
        setSelectedGenre,
        selectedLO,
        setSelectedLO,
        selectedStatus,
        setSelectedStatus,
      }}
    >
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters() {
  const context = useContext(FilterContext)
  if (!context) {
    throw new Error("useFilters must be used within FilterProvider")
  }
  return context
}

export function ProjectSearch() {
  const {
    searchQuery,
    setSearchQuery,
    selectedGenre,
    setSelectedGenre,
    selectedLO,
    setSelectedLO,
    selectedStatus,
    setSelectedStatus,
  } = useFilters()

  return (
    <div className="bg-card border rounded-lg p-4">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="search">検索</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="名前・キーワードで検索"
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="genre">ジャンル</Label>
          <Select value={selectedGenre} onValueChange={setSelectedGenre}>
            <SelectTrigger id="genre">
              <SelectValue placeholder="すべて" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべて</SelectItem>
              {projectGenres.map((genre) => (
                <SelectItem key={genre} value={genre}>
                  {genre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="lo">LO</Label>
          <Select value={selectedLO} onValueChange={setSelectedLO}>
            <SelectTrigger id="lo">
              <SelectValue placeholder="すべて" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべて</SelectItem>
              {learningOutcomes.map((lo) => (
                <SelectItem key={lo.id} value={lo.id}>
                  {lo.tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">ステータス</Label>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger id="status">
              <SelectValue placeholder="すべて" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべて</SelectItem>
              <SelectItem value="in-progress">進行中</SelectItem>
              <SelectItem value="completed">完了済み</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
