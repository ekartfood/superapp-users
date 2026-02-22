export type ServiceType = 'ride' | 'food' | 'send' | 'mart' | 'med' | 'shop' | 'more' | 'ecommerce' | string;

export interface Service {
  id: ServiceType;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface Promo {
  id: string;
  title: string;
  description: string;
  image: string;
  tag: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  category: string;
}
