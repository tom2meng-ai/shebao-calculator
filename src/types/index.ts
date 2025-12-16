export interface City {
  id: number;
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  corporate_rate: number;
  personal_rate: number;
  created_at?: string;
  updated_at?: string;
}

export interface Salary {
  id: number;
  employee_id: string;
  employee_name: string;
  month: string;
  salary_amount: number;
  city_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface Result {
  id: number;
  employee_name: string;
  city_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
  personal_fee: number;
  calculation_time: string;
}

export interface CityUploadData {
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  corporate_rate: number;
  personal_rate: number;
}

export interface SalaryUploadData {
  employee_id: string;
  employee_name: string;
  month: string;
  salary_amount: number;
  city_name: string;
}