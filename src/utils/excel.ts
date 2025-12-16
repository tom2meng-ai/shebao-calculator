import * as XLSX from 'xlsx';
import { CityUploadData, SalaryUploadData } from '@/types';

export async function parseCityExcel(file: File | Buffer): Promise<CityUploadData[]> {
  try {
    let data: Uint8Array;

    if (file instanceof Buffer) {
      // 服务器端：直接使用 Buffer
      data = new Uint8Array(file);
    } else {
      // 客户端：使用 FileReader
      data = await new Promise<Uint8Array>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve(new Uint8Array(e.target?.result as ArrayBuffer));
        };
        reader.onerror = () => reject(new Error('文件读取失败'));
        reader.readAsArrayBuffer(file);
      });
    }

    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    // 跳过表头，从第二行开始
    const rows = jsonData.slice(1);

    const cities: CityUploadData[] = rows
      .filter(row => row.length >= 6 && row[0]) // 过滤空行
      .map(row => ({
        city_name: String(row[0]),
        year: String(row[1]),
        base_min: Number(row[2]),
        base_max: Number(row[3]),
        corporate_rate: Number(row[4]),
        personal_rate: Number(row[5])
      }));

    return cities;
  } catch (error) {
    throw error;
  }
}

export async function parseSalaryExcel(file: File | Buffer): Promise<SalaryUploadData[]> {
  try {
    let data: Uint8Array;

    if (file instanceof Buffer) {
      // 服务器端：直接使用 Buffer
      data = new Uint8Array(file);
    } else {
      // 客户端：使用 FileReader
      data = await new Promise<Uint8Array>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve(new Uint8Array(e.target?.result as ArrayBuffer));
        };
        reader.onerror = () => reject(new Error('文件读取失败'));
        reader.readAsArrayBuffer(file);
      });
    }

    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    // 跳过表头，从第二行开始
    const rows = jsonData.slice(1);

    const salaries: SalaryUploadData[] = rows
      .filter(row => row.length >= 5 && row[0]) // 过滤空行
      .map(row => ({
        employee_id: String(row[0]),
        employee_name: String(row[1]),
        month: String(row[2]),
        salary_amount: Number(row[3]),
        city_name: String(row[4])
      }));

    return salaries;
  } catch (error) {
    throw error;
  }
}

export function exportToExcel(data: any[], filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportToCSV(data: any[], filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}