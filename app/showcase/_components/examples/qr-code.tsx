"use client";

import { Dice4Icon } from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import {
  QRCode,
  QRCodeCanvas,
  QRCodeImage,
  QRCodeOverlay,
  QRCodeSkeleton,
  QRCodeSvg,
} from "~/ui/qr-code";

export function QrCodeSection() {
  return (
    <>
      <Variant title="Default (Canvas)">
        <QRCode size={200} value="https://diceui.com">
          <QRCodeSkeleton />
          <QRCodeCanvas />
        </QRCode>
      </Variant>

      <Variant title="Custom Colors">
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col items-center gap-2">
            <QRCode
              backgroundColor="#f1f5f9"
              foregroundColor="#3b82f6"
              size={150}
              value="https://diceui.com"
            >
              <QRCodeSkeleton />
              <QRCodeCanvas />
            </QRCode>
            <p className="text-muted-foreground text-xs">Blue on Slate</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <QRCode
              foregroundColor="#dc2626"
              level="H"
              size={150}
              value="https://diceui.com"
            >
              <QRCodeSkeleton />
              <QRCodeCanvas />
            </QRCode>
            <p className="text-muted-foreground text-xs">
              High Error Correction
            </p>
          </div>
        </div>
      </Variant>

      <Variant title="Formats & Overlay">
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col items-center gap-2">
            <QRCode level="H" size={120} value="https://diceui.com">
              <QRCodeSkeleton />
              <QRCodeCanvas />
              <QRCodeOverlay className="rounded-full border-2 border-white p-2">
                <Dice4Icon className="size-6" />
              </QRCodeOverlay>
            </QRCode>
            <p className="text-center text-muted-foreground text-xs">
              Canvas + Logo
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <QRCode level="H" size={120} value="https://diceui.com">
              <QRCodeSkeleton />
              <QRCodeSvg />
              <QRCodeOverlay className="rounded-full border-2 border-white bg-linear-to-br from-accent to-muted p-2">
                <Dice4Icon className="size-6" />
              </QRCodeOverlay>
            </QRCode>
            <p className="text-center text-muted-foreground text-xs">
              SVG + Logo
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <QRCode level="H" size={120} value="https://diceui.com">
              <QRCodeSkeleton />
              <QRCodeImage />
              <QRCodeOverlay className="rounded-full border-2 border-white p-1.5">
                <Dice4Icon className="size-6" />
              </QRCodeOverlay>
            </QRCode>
            <p className="text-center text-muted-foreground text-xs">
              Image + Logo
            </p>
          </div>
        </div>
      </Variant>
    </>
  );
}
