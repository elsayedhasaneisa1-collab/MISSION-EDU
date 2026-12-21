"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PrintButton() {
  return (
    <Button type="button" variant="primary" size="md" onClick={() => window.print()} icon={<Printer className="h-4 w-4" />} iconPosition="start">
      اطبع أو احفظ PDF
    </Button>
  );
}

export default PrintButton;
