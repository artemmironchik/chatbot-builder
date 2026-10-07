"use client";

import { useState } from "react";

import { Variant } from "~/app/showcase/_components/section";

import { MaskInput } from "~/ui/mask-input";

function PhoneDateDemo() {
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <MaskInput
        aria-label="Phone number"
        mask="phone"
        onValueChange={setPhone}
        placeholder="(###) ###-####"
        value={phone}
      />
      <MaskInput
        aria-label="Date"
        mask="date"
        onValueChange={setDate}
        placeholder="MM/DD/YYYY"
        value={date}
      />
    </div>
  );
}

function CurrencyDemo() {
  const [usd, setUsd] = useState("");
  const [eur, setEur] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <MaskInput
        aria-label="Amount in USD"
        mask="currency"
        onValueChange={setUsd}
        placeholder="$0.00"
        value={usd}
      />
      <MaskInput
        aria-label="Amount in EUR"
        currency="EUR"
        locale="de-DE"
        mask="currency"
        onValueChange={setEur}
        placeholder="0,00 €"
        value={eur}
      />
    </div>
  );
}

function CreditCardDemo() {
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <MaskInput
        aria-label="Credit card number"
        mask="creditCard"
        onValueChange={setCard}
        placeholder="#### #### #### ####"
        value={card}
      />
      <MaskInput
        aria-label="Card expiry"
        mask="creditCardExpiry"
        onValueChange={setExpiry}
        placeholder="MM/YY"
        value={expiry}
      />
    </div>
  );
}

function MiscDemo() {
  const [pct, setPct] = useState("");
  const [ip, setIp] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <MaskInput
        aria-label="Percentage"
        mask="percentage"
        max={100}
        min={0}
        onValueChange={setPct}
        placeholder="0.00%"
        value={pct}
      />
      <MaskInput
        aria-label="IPv4 address"
        mask="ipv4"
        onValueChange={setIp}
        placeholder="0.0.0.0"
        value={ip}
      />
    </div>
  );
}

export function MaskInputSection() {
  return (
    <>
      <Variant title="Phone & Date">
        <PhoneDateDemo />
      </Variant>
      <Variant title="Currency">
        <CurrencyDemo />
      </Variant>
      <Variant title="Credit Card">
        <CreditCardDemo />
      </Variant>
      <Variant title="Percentage & IPv4">
        <MiscDemo />
      </Variant>
    </>
  );
}
