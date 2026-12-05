import 'react';

// Email clients still honour presentational attributes that React's types omit.
declare module 'react' {
  interface TdHTMLAttributes<T> {
    bgcolor?: string;
  }
  interface TableHTMLAttributes<T> {
    bgcolor?: string;
  }
}
