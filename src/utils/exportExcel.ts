import * as XLSX from 'xlsx';

export const exportDashboardToExcel = (sheets: { data: any[], name: string }[], fileName: string) => {
  const workbook = XLSX.utils.book_new();

  sheets.forEach(sheet => {
    const worksheet = XLSX.utils.json_to_sheet(sheet.data);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
  });

  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};