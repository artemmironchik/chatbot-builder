"use client";

import type { ColumnDef } from "@tanstack/react-table";

import {
  departments,
  type Person,
  skills,
  statuses,
} from "~/app/showcase/_components/data-grid/seeds";

import type { DataGridFeatures } from "~/components/data/shared/features";

export function buildPersonColumns(): ColumnDef<DataGridFeatures, Person>[] {
  const departmentOptions = departments.map((d) => ({ label: d, value: d }));
  const statusOptions = statuses.map((s) => ({ label: s, value: s }));
  const skillOptions = skills.map((s) => ({ label: s, value: s }));

  return [
    {
      accessorKey: "name",
      header: "Name",
      id: "name",
      meta: { cell: { variant: "short-text" }, label: "Name", variant: "text" },
      minSize: 180,
    },
    {
      accessorKey: "age",
      header: "Age",
      id: "age",
      meta: {
        cell: { max: 100, min: 18, step: 1, variant: "number" },
        label: "Age",
        variant: "number",
      },
      minSize: 100,
    },
    {
      accessorKey: "email",
      header: "Email",
      id: "email",
      meta: {
        cell: { variant: "short-text" },
        label: "Email",
        variant: "text",
      },
      minSize: 240,
    },
    {
      accessorKey: "website",
      header: "Website",
      id: "website",
      meta: { cell: { variant: "url" }, label: "Website", variant: "text" },
      minSize: 220,
    },
    {
      accessorKey: "notes",
      header: "Notes",
      id: "notes",
      meta: { cell: { variant: "long-text" }, label: "Notes", variant: "text" },
      minSize: 200,
    },
    {
      accessorKey: "salary",
      header: "Salary",
      id: "salary",
      meta: {
        cell: { min: 0, step: 1000, variant: "number" },
        label: "Salary",
        variant: "number",
      },
      minSize: 160,
    },
    {
      accessorKey: "department",
      header: "Department",
      id: "department",
      meta: {
        cell: {
          options: departmentOptions,
          variant: "select",
        },
        label: "Department",
        options: departmentOptions,
        variant: "select",
      },
      minSize: 180,
    },
    {
      accessorKey: "status",
      header: "Status",
      id: "status",
      meta: {
        cell: {
          options: statusOptions,
          variant: "select",
        },
        label: "Status",
        options: statusOptions,
        variant: "select",
      },
      minSize: 160,
    },
    {
      accessorKey: "skills",
      header: "Skills",
      id: "skills",
      meta: {
        cell: {
          options: skillOptions,
          variant: "multi-select",
        },
        label: "Skills",
        options: skillOptions,
        variant: "multiSelect",
      },
      minSize: 240,
    },
    {
      accessorKey: "isActive",
      header: "Active",
      id: "isActive",
      meta: {
        cell: { variant: "checkbox" },
        label: "Active",
        variant: "boolean",
      },
      minSize: 120,
    },
    {
      accessorKey: "startDate",
      header: "Start Date",
      id: "startDate",
      meta: {
        cell: { variant: "date" },
        label: "Start Date",
        variant: "date",
      },
      minSize: 150,
    },
    {
      accessorKey: "attachments",
      enableColumnFilter: false,
      enableSorting: false,
      header: "Attachments",
      id: "attachments",
      meta: {
        cell: {
          accept:
            "image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx",
          maxFileSize: 10 * 1024 * 1024,
          maxFiles: 5,
          multiple: true,
          variant: "file",
        },
        label: "Attachments",
      },
      minSize: 240,
    },
  ];
}
