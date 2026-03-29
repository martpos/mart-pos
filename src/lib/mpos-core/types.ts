export type ReceiptContentNode =
  | {
      type: "image";
      data: string;
      align?: "left" | "center" | "right";
      maxWidth?: number;
    }
  | {
      type: "text";
      value: string;
      align?: "left" | "center" | "right";
      bold?: boolean;
    }
  | {
      type: "divider";
    }
  | {
      type: "item";
      name: string;
      qty: number;
      unitPrice: number | string;
      total: number | string;
    }
  | {
      type: "totals";
      subtotal_label?: string;
      subtotal: number | string;
      tax_label?: string;
      tax: number | string;
      grand_total_label?: string;
      grand_total: number | string;
    }
  | {
      type: "qr";
      value: string;
      align?: "left" | "center" | "right";
    }
  | {
      type: "barcode";
      value: string;
      symbology?: string;
      height?: number;
      showText?: boolean;
      fullWidth?: boolean;
      align?: "left" | "center" | "right";
    }
  | {
      type: "cut";
    }
  | {
      type: "cash_drawer";
    };

export interface ReceiptDocument {
  type: "receipt";
  paperWidthMm: number;
  contentBlocks: ReceiptContentNode[];
}

export interface ReceiptDocumentPayload {
  printerId?: string | null;
  document: ReceiptDocument;
}
