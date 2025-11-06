export interface Country {
  id: number;
  code: string;
  title: string;
  selected?: boolean;
}

export interface Category {
  id: number;
  title: string;
  slug: string;
  selected?: boolean;
}

export const countryList: Country[] = [
  { id: 0, code: "", title: "All", selected: false },
  { id: 1, code: "us", title: "United States", selected: false },
  { id: 2, code: "gb", title: "United Kingdom", selected: false },
  { id: 3, code: "in", title: "India", selected: false },
  { id: 4, code: "fr", title: "France", selected: false },
  { id: 5, code: "de", title: "Germany", selected: false },
  { id: 6, code: "ca", title: "Canada", selected: false },
  { id: 7, code: "au", title: "Australia", selected: false },
  { id: 8, code: "jp", title: "Japan", selected: false },
  { id: 9, code: "za", title: "South Africa", selected: false },
  { id: 10, code: "ng", title: "Nigeria", selected: false }
];

export const newsCategoryList: Category[] = [
  { id: 1, title: "All", slug: "", selected: false },
  { id: 2, title: "Politics", slug: "politics", selected: false },
  { id: 3, title: "Science", slug: "science", selected: false },
  { id: 4, title: "Entertainment", slug: "entertainment", selected: false },
  { id: 5, title: "Technology", slug: "technology", selected: false },
  { id: 6, title: "Sports", slug: "sports", selected: false },
  { id: 7, title: "Health", slug: "health", selected: false },
  { id: 8, title: "Business", slug: "business", selected: false },
  { id: 9, title: "World", slug: "world", selected: false }
];

