export type ReceiptContentNode =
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
      unitPrice: number;
      total: number;
    }
  | {
      type: "totals";
      subtotal: number;
      tax: number;
      grandTotal: number;
    }
  | {
      type: "qr";
      value: string;
    }
  | {
      type: "barcode";
      value: string;
      symbology?: string;
      height?: number;
    }
  | {
      type: "cut";
    };

export interface ReceiptDocument {
  type: "receipt";
  paperWidthMm: number;
  content: ReceiptContentNode[];
}

export interface ReceiptDocumentPayload {
  printerId?: string | null;
  document: ReceiptDocument;
}
