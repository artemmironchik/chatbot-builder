import type { FC, ReactNode, SVGProps } from "react";

export interface Option<TValue = string> {
  count?: number;
  description?: ReactNode;
  disabled?: boolean;
  icon?: FC<SVGProps<SVGSVGElement>>;
  label: ReactNode;
  value: TValue;
}

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type StringKeyOf<T> = Extract<keyof T, string>;

export type NonUndefined<T> = T extends undefined ? never : T;

export type DalResponse<T = unknown> =
  | {
      data: T;
      error: null;
    }
  | {
      data: null | T;
      error: string;
    };
