"use client"

import * as React from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  RiAddLine,
  RiArrowDownLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiArrowUpLine,
  RiDeleteBinLine,
  RiExpandUpDownLine,
  RiPencilLine,
  RiLayoutColumnLine,
  RiSearchLine
} from "@remixicon/react"
import { Eye, Mail } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/shared/utils/utils"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { Checkbox } from "@/shared/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select"
import { Input } from "@/shared/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"
import { useIsMobile } from "@/shared/hooks/use-mobile"

import type { ExtendedMember } from "../models/ExtendedMember"
import { useNavigate } from 'react-router-dom'
import {
  SendNoticeDialog,
  type SendNoticeTarget,
} from "@/features/memberships/components/SendNoticeDialog"
import { BatchNoticeDialog } from "@/features/memberships/components/BatchNoticeDialog"
import { getExpirationNoticeEligibility } from "@/features/memberships/utils/expirationNotice"

type MembersDataTableProps = {
  initialData: ExtendedMember[]
  title?: string
  subtitle?: string
  onEdit?: (id: number) => void
  onDelete?: (id: number) => void
  onNew?: () => void
  onNoticeSent?: () => Promise<void> | void
  activeCount?: number
  inactiveCount?: number
  totalCount?: number
}

const COLUMN_LABELS: Record<string, string> = {
  name: "Socio",
  docNumber: "Documento",
  plan: "Plan",
  status: "Estado",
  nextExpiration: "Próximo Vencimiento",
}

const dateFmt = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

function formatDate(value: string | undefined) {
  if (!value) return '-'
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : dateFmt.format(parsed)
}

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (sorted === "asc") {
    return <RiArrowUpLine className="size-3.5" aria-hidden="true" />
  }
  if (sorted === "desc") {
    return <RiArrowDownLine className="size-3.5" aria-hidden="true" />
  }
  return (
    <RiExpandUpDownLine
      className="size-3.5 text-muted-foreground/60"
      aria-hidden="true"
    />
  )
}

export default function MembersDataTable({
  initialData,
  title,
  subtitle,
  onEdit,
  onDelete,
  onNew,
  onNoticeSent,
  activeCount,
  inactiveCount,
  totalCount,
}: MembersDataTableProps) {
  const navigate = useNavigate()

  const isMobile = useIsMobile()
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "nextExpiration", desc: true },
  ])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [data, setData] = React.useState(initialData)
  const [noticeTarget, setNoticeTarget] = React.useState<SendNoticeTarget | null>(null)
  const [noticeDialogOpen, setNoticeDialogOpen] = React.useState(false)
  const [batchDialogOpen, setBatchDialogOpen] = React.useState(false)
  const [batchMode, setBatchMode] = React.useState<'expiring' | 'selected'>('expiring')

  React.useEffect(() => {
    setData(initialData)
  }, [initialData])

  const columns: ColumnDef<ExtendedMember>[] = [
    {
      id: "select",
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) =>
            table.toggleAllPageRowsSelected(checked === true)
          }
          aria-label="Select all members on this page"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
          aria-label={`Select ${row.original.name}`}
        />
      ),
    },
    {
      accessorKey: "name",
      enableHiding: false,
      header: ({ column }) => (
        <button
          type="button"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-mx-1 inline-flex items-center gap-1 rounded-none px-1 text-sm font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          Socio
          <SortIcon sorted={column.getIsSorted()} />
        </button>
      ),
      filterFn: (row, _id, value: string) => {
        const q = value.toLowerCase()
        return (
          row.original.name.toLowerCase().includes(q) ||
          row.original.surname.toLowerCase().includes(q) ||
          row.original.email.toLowerCase().includes(q) ||
          (row.original.docNumber ? row.original.docNumber.toLowerCase().includes(q) : false)
        )
      },
      cell: ({ row }) => {
        const member = row.original
        return (
          <div className="flex min-w-0 w-full items-center justify-start gap-3 text-left">
            <div className="min-w-0 text-left">
              <p className="truncate text-base leading-tight font-medium">{member.name} {member.surname}</p>
              <p className="truncate text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "docNumber",
      header: ({ column }) => (
        <button
          type="button"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-mx-1 inline-flex items-center gap-1 rounded-none px-1 text-sm font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          Documento
          <SortIcon sorted={column.getIsSorted()} />
        </button>
      ),
      cell: ({ row }) => (
        <span className="text-base tabular-nums font-mono text-muted-foreground">
          {row.original.docNumber || '-'}
        </span>
      ),
    },
    {
      accessorKey: "plan",
      header: ({ column }) => (
        <button
          type="button"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-mx-1 inline-flex items-center gap-1 rounded-none px-1 text-sm font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          Plan
          <SortIcon sorted={column.getIsSorted()} />
        </button>
      ),
      cell: ({ row }) => (
        <span className="text-base">{row.original.plan || 'Sin plan'}</span>
      ),
    },
    {
      accessorKey: "status",
      enableSorting: false,
      header: () => (
        <span className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Estado
        </span>
      ),
      filterFn: (row, _id, value: string) => {
        if (!value || value === "ALL") return true
        const currentMembershipStatus = row.original.membershipStatus ?? row.original.status
        const memberStatus = row.original.status
        if (value === "ACTIVE") {
          return currentMembershipStatus === "ACTIVE" && memberStatus === "ACTIVE"
        }
        if (value === "EXPIRED") {
          return (
            memberStatus === "ACTIVE" && currentMembershipStatus === "EXPIRED"
          )
        }
        if (value === "INACTIVE") {
          return (
            memberStatus === "INACTIVE" ||
            currentMembershipStatus === "INACTIVE" ||
            currentMembershipStatus === "CANCELLED"
          )
        }
        return true
      },
      cell: ({ row }) => {
        const memberStatus = row.original.status
        const membershipStatus = row.original.membershipStatus ?? memberStatus

        if (
          memberStatus === "INACTIVE" ||
          membershipStatus === "INACTIVE" ||
          membershipStatus === "CANCELLED"
        ) {
          return <Badge variant="destructive" className="text-sm">Inactivo</Badge>
        }
        if (membershipStatus === "EXPIRED") {
          return <Badge variant="outline" className="text-sm">Vencido</Badge>
        }
        return <Badge variant="default" className="text-sm">Activo</Badge>
      },

    },
    {
      accessorKey: "nextExpiration",
      sortingFn: "datetime",
      header: ({ column }) => (
        <button
          type="button"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-mx-1 inline-flex items-center justify-center gap-1 rounded-none px-1 text-sm font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          Próximo Vencimiento
          <SortIcon sorted={column.getIsSorted()} />
        </button>
      ),
      cell: ({ row }) => (
        <span className="block text-center text-sm text-muted-foreground tabular-nums">
          {formatDate(row.original.nextExpiration)}
        </span>
      ),
    },
    {
      id: "actions",
      enableSorting: false,
      enableHiding: false,
      header: () => (
        <span className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Acciones
        </span>
      ),
      cell: ({ row }) => {
        const member = row.original
        const eligibility = getExpirationNoticeEligibility({
          membershipId: member.membershipId,
          membershipStatus: member.membershipStatus,
          memberStatus: member.status,
          endDate: member.nextExpiration,
          lastExpirationNoticeSentAt: member.lastExpirationNoticeSentAt,
        })

        return (
          <div className="flex justify-center gap-1">
            <Button variant="ghost" size="icon-sm" className="cursor-pointer" title="Ver detalles" onClick={() => navigate(`/administrativo/socios/${member.id}`)}>
              <Eye aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="cursor-pointer"
              disabled={!eligibility.allowed}
              title={eligibility.allowed ? "Enviar recordatorio" : eligibility.reason}
              onClick={() => {
                if (!member.membershipId) return
                setNoticeTarget({
                  membershipId: member.membershipId,
                  memberName: `${member.name} ${member.surname}`,
                  email: member.email,
                  planName: member.plan,
                  endDate: member.nextExpiration,
                  membershipStatus: member.membershipStatus,
                  memberStatus: member.status,
                  lastExpirationNoticeSentAt: member.lastExpirationNoticeSentAt,
                })
                setNoticeDialogOpen(true)
              }}
            >
              <Mail aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon-sm" className="cursor-pointer" title="Editar" onClick={() => onEdit?.(member.id)}>
              <RiPencilLine aria-hidden="true" />
            </Button>
            <Button variant="destructive" size="icon-sm" className="cursor-pointer" title="Eliminar" onClick={() => onDelete?.(member.id)}>
              <RiDeleteBinLine aria-hidden="true" />
            </Button>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id.toString(),
    state: { sorting, columnFilters, columnVisibility, rowSelection },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 6 } },
  })

  React.useEffect(() => {
    setColumnVisibility((prev) => {
      if (Object.keys(prev).length > 0) {
        return prev
      }
      return isMobile ? { nextExpiration: false, docNumber:false} : {}
    })
  }, [isMobile])

  const nameFilter = (table.getColumn("name")?.getFilterValue() as string) ?? ""
  const selectedCount = table.getFilteredSelectedRowModel().rows.length
  const pageCount = table.getPageCount()

  function handleRemove() {
    const selectedIds = new Set(
      table.getFilteredSelectedRowModel().rows.map((row) => row.id)
    )
    setData((prev) => prev.filter((row) => !selectedIds.has(row.id.toString())))
    table.resetRowSelection()
    toast("Members removed", {
      description: `${selectedIds.size} ${selectedIds.size === 1 ? "member" : "members"} removed from the workspace.`,
    })
  }

  return (
    <section className="w-full">
      <div className="w-full">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div>
              <h1 className="text-2xl font-semibold">{title ?? ""}</h1>
              <p className="text-sm text-muted-foreground">
                {subtitle ?? ""}
              </p>
            </div>
            {(activeCount !== undefined || inactiveCount !== undefined || totalCount !== undefined) && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeCount !== undefined && (
                  <Badge variant="secondary" className="px-2.5 py-0.5 text-xs">
                    Socios activos: {activeCount}
                  </Badge>
                )}
                {inactiveCount !== undefined && (
                  <Badge variant="secondary" className="px-2.5 py-0.5 text-xs">
                    Socios inactivos: {inactiveCount}
                  </Badge>
                )}
                {totalCount !== undefined && (
                  <Badge variant="secondary" className="px-2.5 py-0.5 text-xs">
                    Total: {totalCount}
                  </Badge>
                )}
              </div>
            )}
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {/* Buscador de Socios por Nombre, Email o documento */}
            <div className="relative min-w-0 flex-1 sm:w-auto sm:flex-none">
              <RiSearchLine
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={nameFilter}
                onChange={(event) =>
                  table.getColumn("name")?.setFilterValue(event.target.value)
                }
                placeholder="Buscar socios o documento..."
                className="h-8 w-full sm:w-52 pl-8 text-sm"
                aria-label="Buscar socios por nombre, email o documento"
              />
            </div>

            {/* Selector de Filtro de Estado */}
            <Select
              value={(table.getColumn("status")?.getFilterValue() as string) ?? "ALL"}
              onValueChange={(val) => {
                table.getColumn("status")?.setFilterValue(val === "ALL" ? undefined : val)
              }}
            >
              <SelectTrigger className="h-8 w-37 text-sm">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos los estados</SelectItem>
                <SelectItem value="ACTIVE">Activos</SelectItem>
                <SelectItem value="EXPIRED">Vencidos</SelectItem>
                <SelectItem value="INACTIVE">Inactivos</SelectItem>
              </SelectContent>
            </Select>

            {/* Selector de Columnas Visibles */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 shrink-0"
                  aria-label="Toggle columns"
                >
                  <RiLayoutColumnLine className="size-3.5" aria-hidden="true" />
                  Columnas
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Filtrar Columnas</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(checked) =>
                          column.toggleVisibility(checked === true)
                        }
                      >
                        {COLUMN_LABELS[column.id] ?? column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Botón Notificar a todos los próximos a vencer */}
            <Button
              variant="outline"
              size="sm"
              className="h-8 shrink-0"
              disabled={selectedCount > 0}
              title={
                selectedCount > 0
                  ? 'Usá "Enviar Mail" en la barra de selección para notificar a los socios seleccionados'
                  : 'Notificar a todos los socios activos que vencen en los próximos 5 días'
              }
              onClick={() => {
                setBatchMode('expiring')
                setBatchDialogOpen(true)
              }}
            >
              <Mail className="size-3.5" aria-hidden="true" />
              Notificar a todos (próx. 5 días)
            </Button>

            {/* Botón Nuevo Socio */}
            {onNew && (
              <Button
                size="sm"
                className="h-8"
                onClick={onNew}
              >
                <RiAddLine className="mr-1 size-3.5" aria-hidden="true" />
                Nuevo Socio
              </Button>
            )}
          </div>
        </div>

        {selectedCount > 0 && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border border-border bg-muted/40 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground tabular-nums">
                {selectedCount} {selectedCount === 1 ? "socio seleccionado" : "socios seleccionados"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                onClick={() => table.resetRowSelection()}
              >
                Limpiar
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setBatchMode('selected')
                  setBatchDialogOpen(true)
                }}
              >
                <Mail className="size-3.5" aria-hidden="true" />
                Enviar Mail
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={handleRemove}
              >
                <RiDeleteBinLine className="size-3.5" aria-hidden="true" />
                Eliminar
              </Button>
            </div>
          </div>
        )}

        <div className="border border-border bg-card">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-border bg-muted/40 hover:bg-muted/40"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={cn(
                        "h-10 text-center align-middle text-sm",
                        header.column.id === "select" && "pl-4 text-left",
                        header.column.id === "name" && "pl-2 text-left",
                        header.column.id === "nextExpiration" && "px-3"
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className="border-b border-border transition-colors duration-100 last:border-b-0 hover:bg-muted/30"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "py-3 text-center align-middle",
                          cell.column.id === "select" && "pl-4 text-left",
                          cell.column.id === "name" && "pl-2 text-left",
                          cell.column.id === "nextExpiration" && "px-3"
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-sm text-muted-foreground"
                  >
                    No se encontraron socios.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-end gap-4 border-t border-border bg-muted/20 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="size-7"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="Página anterior"
              >
                <RiArrowLeftSLine className="size-3.5" aria-hidden="true" />
              </Button>
              <span className="px-1 text-sm text-muted-foreground tabular-nums">
                Página {table.getState().pagination.pageIndex + 1} de{" "}
                {Math.max(pageCount, 1)}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="size-7"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="Página siguiente"
              >
                <RiArrowRightSLine className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <SendNoticeDialog
        open={noticeDialogOpen}
        onOpenChange={setNoticeDialogOpen}
        target={noticeTarget}
        onSent={onNoticeSent}
      />

      <BatchNoticeDialog
        open={batchDialogOpen}
        onOpenChange={setBatchDialogOpen}
        mode={batchMode}
        selectedMembers={table.getFilteredSelectedRowModel().rows.map((r) => r.original)}
        onCompleted={async () => {
          table.resetRowSelection()
          await onNoticeSent?.()
        }}
      />
    </section>
  )
}
