#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import sys
import os
import pymupdf

def main():
    if len(sys.argv) < 2:
        print("Usage: python pdf_to_images.py <pdf_path> [<output_dir>|--count] [dpi]")
        sys.exit(1)

    pdf_path = sys.argv[1]

    if not os.path.exists(pdf_path):
        print(f"Error: PDF file not found at {pdf_path}", file=sys.stderr)
        sys.exit(1)

    try:
        doc = pymupdf.open(pdf_path)

        if len(sys.argv) > 2 and sys.argv[2] == "--count":
            print(len(doc))
            return

        output_dir = sys.argv[2] if len(sys.argv) > 2 else "."
        dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 300

        os.makedirs(output_dir, exist_ok=True)

        count = 0
        for i, page in enumerate(doc):
            pix = page.get_pixmap(dpi=dpi)
            output_path = os.path.join(output_dir, f"slide_{i+1}.png")
            pix.save(output_path)
            count += 1

        print(f"SLIDES_GENERATED:{count}")
    except Exception as e:
        print(f"Error processing PDF: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
