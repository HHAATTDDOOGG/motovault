import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { format, parseISO } from 'date-fns'
import type { Motorcycle, MaintenanceLog, MaintenanceType, FuelLog, Expense } from '@/types'

interface ExportData {
  motorcycle: Motorcycle
  maintenanceLogs: MaintenanceLog[]
  maintenanceTypes: MaintenanceType[]
  fuelLogs: FuelLog[]
  expenses: Expense[]
}

export async function exportServiceRecordPDF(data: ExportData): Promise<void> {
  const { motorcycle, maintenanceLogs, maintenanceTypes, fuelLogs, expenses } = data
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const typeMap = new Map(maintenanceTypes.map(t => [t.id, t]))
  const pageWidth = doc.internal.pageSize.getWidth()

  // Header
  doc.setFillColor(0, 48, 135)
  doc.rect(0, 0, pageWidth, 35, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('MotoVault', 15, 15)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Service Record', 15, 22)
  doc.text(`Generated: ${format(new Date(), 'MMMM d, yyyy')}`, 15, 28)

  // Motorcycle info
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(motorcycle.name, 15, 48)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(
    `${motorcycle.year} ${motorcycle.manufacturer} ${motorcycle.model}` +
    (motorcycle.plate_number ? `  ·  ${motorcycle.plate_number}` : ''),
    15, 55
  )
  doc.text(`Current ODO: ${motorcycle.current_odo.toLocaleString()} km`, 15, 61)

  // Maintenance History
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('Maintenance History', 15, 75)

  const maintenanceRows = [...maintenanceLogs]
    .sort((a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime())
    .map(log => [
      format(parseISO(log.performed_at), 'MMM d, yyyy'),
      typeMap.get(log.maintenance_type_id)?.name ?? 'Unknown',
      typeMap.get(log.maintenance_type_id)?.category ?? '',
      `${log.odo.toLocaleString()} km`,
      log.cost ? `₱${log.cost.toLocaleString()}` : '—',
      log.notes ?? '—',
    ])

  autoTable(doc, {
    startY: 80,
    head: [['Date', 'Service', 'Category', 'ODO', 'Cost', 'Notes']],
    body: maintenanceRows,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [0, 48, 135], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25 },
      3: { cellWidth: 22 },
      4: { cellWidth: 20 },
      5: { cellWidth: 'auto' },
    },
  })

  // Fuel Log
  // @ts-expect-error jspdf-autotable augments doc
  const afterMaint = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  if (fuelLogs.length > 0) {
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('Fuel Log', 15, afterMaint)

    const fuelRows = [...fuelLogs]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((log, idx, arr) => {
        const prev = arr[idx + 1]
        const kmDriven = prev ? log.odo - prev.odo : null
        const kmL = kmDriven && log.liters > 0 ? (kmDriven / log.liters).toFixed(1) : '—'
        return [
          format(parseISO(log.created_at), 'MMM d, yyyy'),
          `${log.odo.toLocaleString()} km`,
          `${log.liters} L`,
          log.cost ? `₱${log.cost.toLocaleString()}` : '—',
          `${kmL} km/L`,
        ]
      })

    autoTable(doc, {
      startY: afterMaint + 5,
      head: [['Date', 'ODO', 'Liters', 'Cost', 'Efficiency']],
      body: fuelRows,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [0, 48, 135], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
    })
  }

  // Expenses
  // @ts-expect-error jspdf-autotable
  const afterFuel = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  if (expenses.length > 0) {
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('Expenses', 15, afterFuel)

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)

    const expenseRows = [...expenses]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(exp => [
        format(parseISO(exp.created_at), 'MMM d, yyyy'),
        exp.title,
        `₱${exp.amount.toLocaleString()}`,
        exp.notes ?? '—',
      ])

    expenseRows.push(['', 'Total', `₱${totalExpenses.toLocaleString()}`, ''])

    autoTable(doc, {
      startY: afterFuel + 5,
      head: [['Date', 'Description', 'Amount', 'Notes']],
      body: expenseRows,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [0, 48, 135], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
    })
  }

  // Footer on each page
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `MotoVault Service Record  ·  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    )
  }

  const filename = `${motorcycle.name.replace(/\s+/g, '_')}_service_record_${format(new Date(), 'yyyy-MM-dd')}.pdf`
  doc.save(filename)
}
