"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/ui/table";

export function TableSection() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Grade</TableHead>
          <TableHead className="text-right">Score</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">Alex</TableCell>
          <TableCell>Engineer</TableCell>
          <TableCell>Senior</TableCell>
          <TableCell className="text-right">92</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Sarah</TableCell>
          <TableCell>Designer</TableCell>
          <TableCell>Mid</TableCell>
          <TableCell className="text-right">78</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Chris</TableCell>
          <TableCell>Marketer</TableCell>
          <TableCell>Senior</TableCell>
          <TableCell className="text-right">85</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
