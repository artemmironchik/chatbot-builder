"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react";
import {
  type ChangeEvent,
  type ComponentProps,
  type ComponentRef,
  createContext,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
} from "~/ui/combobox";
import { inputShellBase, inputShellState } from "~/ui/config/input-shell";
import { inputInnerClass } from "~/ui/input";
import { useComposedRefs } from "~/ui/lib/compose-refs";
import type { FieldSizeWithNumber } from "~/ui/lib/ui-types";
import { VisuallyHiddenInput } from "~/ui/visually-hidden-input";

import { useAsRef } from "~/hooks/use-as-ref";
import { useIsomorphicLayoutEffect } from "~/hooks/use-isomorphic-layout-effect";
import { useLazyRef } from "~/hooks/use-lazy-ref";

import { cn } from "~/lib/cn";

const ROOT_NAME = "PhoneInput";
const COUNTRY_SELECT_NAME = "PhoneInputCountrySelect";
const FIELD_NAME = "PhoneInputField";

/**
 * @see https://github.com/mukeshsoni/country-telephone-data/blob/master/country_telephone_data.js
 * @format [iso2, dialCode]
 */
const COUNTRY_DATA: [string, string][] = [
  ["af", "93"],
  ["ax", "358"],
  ["al", "355"],
  ["dz", "213"],
  ["as", "1684"],
  ["ad", "376"],
  ["ao", "244"],
  ["ai", "1264"],
  ["ag", "1268"],
  ["ar", "54"],
  ["am", "374"],
  ["aw", "297"],
  ["au", "61"],
  ["at", "43"],
  ["az", "994"],
  ["bs", "1242"],
  ["bh", "973"],
  ["bd", "880"],
  ["bb", "1246"],
  ["by", "375"],
  ["be", "32"],
  ["bz", "501"],
  ["bj", "229"],
  ["bm", "1441"],
  ["bt", "975"],
  ["bo", "591"],
  ["ba", "387"],
  ["bw", "267"],
  ["br", "55"],
  ["io", "246"],
  ["vg", "1284"],
  ["bn", "673"],
  ["bg", "359"],
  ["bf", "226"],
  ["bi", "257"],
  ["kh", "855"],
  ["cm", "237"],
  ["ca", "1"],
  ["cv", "238"],
  ["bq", "599"],
  ["ky", "1345"],
  ["cf", "236"],
  ["td", "235"],
  ["cl", "56"],
  ["cn", "86"],
  ["co", "57"],
  ["km", "269"],
  ["cd", "243"],
  ["cg", "242"],
  ["ck", "682"],
  ["cr", "506"],
  ["ci", "225"],
  ["hr", "385"],
  ["cu", "53"],
  ["cw", "599"],
  ["cy", "357"],
  ["cz", "420"],
  ["dk", "45"],
  ["dj", "253"],
  ["dm", "1767"],
  ["do", "1"],
  ["ec", "593"],
  ["eg", "20"],
  ["sv", "503"],
  ["gq", "240"],
  ["er", "291"],
  ["ee", "372"],
  ["et", "251"],
  ["fk", "500"],
  ["fo", "298"],
  ["fj", "679"],
  ["fi", "358"],
  ["fr", "33"],
  ["gf", "594"],
  ["pf", "689"],
  ["ga", "241"],
  ["gm", "220"],
  ["ge", "995"],
  ["de", "49"],
  ["gh", "233"],
  ["gi", "350"],
  ["gr", "30"],
  ["gl", "299"],
  ["gd", "1473"],
  ["gp", "590"],
  ["gu", "1671"],
  ["gt", "502"],
  ["gg", "44"],
  ["gn", "224"],
  ["gw", "245"],
  ["gy", "592"],
  ["ht", "509"],
  ["hn", "504"],
  ["hk", "852"],
  ["hu", "36"],
  ["is", "354"],
  ["in", "91"],
  ["id", "62"],
  ["ir", "98"],
  ["iq", "964"],
  ["ie", "353"],
  ["im", "44"],
  ["il", "972"],
  ["it", "39"],
  ["jm", "1876"],
  ["jp", "81"],
  ["je", "44"],
  ["jo", "962"],
  ["kz", "7"],
  ["ke", "254"],
  ["ki", "686"],
  ["xk", "383"],
  ["kw", "965"],
  ["kg", "996"],
  ["la", "856"],
  ["lv", "371"],
  ["lb", "961"],
  ["ls", "266"],
  ["lr", "231"],
  ["ly", "218"],
  ["li", "423"],
  ["lt", "370"],
  ["lu", "352"],
  ["mo", "853"],
  ["mk", "389"],
  ["mg", "261"],
  ["mw", "265"],
  ["my", "60"],
  ["mv", "960"],
  ["ml", "223"],
  ["mt", "356"],
  ["mh", "692"],
  ["mq", "596"],
  ["mr", "222"],
  ["mu", "230"],
  ["mx", "52"],
  ["fm", "691"],
  ["md", "373"],
  ["mc", "377"],
  ["mn", "976"],
  ["me", "382"],
  ["ms", "1664"],
  ["ma", "212"],
  ["mz", "258"],
  ["mm", "95"],
  ["na", "264"],
  ["nr", "674"],
  ["np", "977"],
  ["nl", "31"],
  ["nc", "687"],
  ["nz", "64"],
  ["ni", "505"],
  ["ne", "227"],
  ["ng", "234"],
  ["nu", "683"],
  ["nf", "672"],
  ["kp", "850"],
  ["mp", "1670"],
  ["no", "47"],
  ["om", "968"],
  ["pk", "92"],
  ["pw", "680"],
  ["ps", "970"],
  ["pa", "507"],
  ["pg", "675"],
  ["py", "595"],
  ["pe", "51"],
  ["ph", "63"],
  ["pl", "48"],
  ["pt", "351"],
  ["pr", "1"],
  ["qa", "974"],
  ["re", "262"],
  ["ro", "40"],
  ["ru", "7"],
  ["rw", "250"],
  ["bl", "590"],
  ["sh", "290"],
  ["kn", "1869"],
  ["lc", "1758"],
  ["mf", "590"],
  ["pm", "508"],
  ["vc", "1784"],
  ["ws", "685"],
  ["sm", "378"],
  ["st", "239"],
  ["sa", "966"],
  ["sn", "221"],
  ["rs", "381"],
  ["sc", "248"],
  ["sl", "232"],
  ["sg", "65"],
  ["sx", "1721"],
  ["sk", "421"],
  ["si", "386"],
  ["sb", "677"],
  ["so", "252"],
  ["za", "27"],
  ["kr", "82"],
  ["ss", "211"],
  ["es", "34"],
  ["lk", "94"],
  ["sd", "249"],
  ["sr", "597"],
  ["sz", "268"],
  ["se", "46"],
  ["ch", "41"],
  ["sy", "963"],
  ["tw", "886"],
  ["tj", "992"],
  ["tz", "255"],
  ["th", "66"],
  ["tl", "670"],
  ["tg", "228"],
  ["tk", "690"],
  ["to", "676"],
  ["tt", "1868"],
  ["tn", "216"],
  ["tr", "90"],
  ["tm", "993"],
  ["tc", "1649"],
  ["tv", "688"],
  ["vi", "1340"],
  ["ug", "256"],
  ["ua", "380"],
  ["ae", "971"],
  ["gb", "44"],
  ["us", "1"],
  ["uy", "598"],
  ["uz", "998"],
  ["vu", "678"],
  ["va", "39"],
  ["ve", "58"],
  ["vn", "84"],
  ["wf", "681"],
  ["eh", "212"],
  ["ye", "967"],
  ["zm", "260"],
  ["zw", "263"],
];

interface Country {
  code: string;
  dialCode: string;
  flag?: string;
  name: string;
}

function getCountryName(countryCode: string, locale = "en"): string {
  try {
    const regionNames = new Intl.DisplayNames([locale], { type: "region" });
    return regionNames.of(countryCode) ?? countryCode;
  } catch {
    return countryCode;
  }
}

function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127_397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

function getCountries(): Country[] {
  return COUNTRY_DATA.map(([iso2, dialCode]): Country => {
    const code = iso2.toUpperCase();
    return {
      code,
      dialCode: `+${dialCode}`,
      flag: getFlagEmoji(code),
      name: getCountryName(code),
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

function detectCountryFromNumber(
  value: string,
  countries: Country[]
): Country | undefined {
  if (!value?.startsWith("+")) return;

  const digits = value.slice(1).replace(/\D/g, "");
  if (!digits) return;

  const sorted = [...countries].sort(
    (a, b) => b.dialCode.length - a.dialCode.length
  );

  const matches: Country[] = [];
  for (const country of sorted) {
    const dialCode = country.dialCode.slice(1);
    if (digits.startsWith(dialCode)) {
      matches.push(country);
    }
  }

  if (matches.length === 0) return;

  if (matches.length > 1 && matches[0]?.dialCode === "+1") {
    const usCountry = matches.find((c) => c.code === "US");
    if (usCountry) return usCountry;
  }

  return matches[0];
}

function formatPhoneNumber(value: string, countries: Country[]): string {
  if (!value) return "";

  const normalized = value.startsWith("+") ? value : `+${value}`;

  const digits = normalized.slice(1).replace(/\D/g, "");
  if (!digits) return "+";

  const detected = detectCountryFromNumber(`+${digits}`, countries);
  const dialCodeLength = detected
    ? detected.dialCode.slice(1).length
    : Math.min(digits.length, 3);

  const countryCode = digits.slice(0, dialCodeLength);
  const rest = digits.slice(dialCodeLength);

  let formatted = `+${countryCode}`;

  if (rest) {
    formatted += " ";
    for (let i = 0; i < rest.length; i++) {
      if (i > 0 && i % 3 === 0) {
        formatted += " ";
      }
      formatted += rest[i];
    }
  }

  return formatted;
}

type RootElement = ComponentRef<typeof PhoneInput>;

interface StoreState {
  country: string;
  open: boolean;
  startsWithPlus: boolean;
  value: string;
}

interface Store {
  getState: () => StoreState;
  notify: () => void;
  setState: <K extends keyof StoreState>(key: K, value: StoreState[K]) => void;
  subscribe: (callback: () => void) => () => void;
}

const StoreContext = createContext<Store | null>(null);

function useStoreContext(consumerName: string) {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

export function usePhoneInput<T>(
  selector: (state: StoreState) => T,

  ogStore?: Store | null
): T {
  const contextStore = useContext(StoreContext);

  const store = ogStore ?? contextStore;

  if (!store) {
    throw new Error(`\`usePhoneInput\` must be used within \`${ROOT_NAME}\``);
  }

  const getSnapshot = () => selector(store.getState());

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
interface PhoneInputContextValue {
  countries: Country[];
  disabled?: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  invalid?: boolean;
  placeholder: string;
  readOnly?: boolean;
  required?: boolean;
  rootId: string;
  rootRef: RefObject<HTMLDivElement | null>;
  showFlag: boolean;
  size: FieldSizeWithNumber;
}

const PhoneInputContext = createContext<PhoneInputContextValue | null>(null);

function usePhoneInputContext(consumerName: string) {
  const context = useContext(PhoneInputContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

const phoneInputVariants = cva(
  cn("flex items-center", inputShellBase, inputShellState),
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "h-field-md sm:h-field-sm",
        lg: "h-field-lg sm:h-field-md",
        sm: "h-field-sm sm:h-field-xs",
      },
    },
  }
);

export interface PhoneInputProps
  extends Omit<ComponentProps<"div">, "size">,
    useRender.ComponentProps<"div"> {
  countries?: Country[];
  country?: string;
  defaultCountry?: string;
  defaultValue?: string;
  disabled?: boolean;
  invalid?: boolean;
  name?: string;
  onCountryChange?: (country: string) => void;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  showFlag?: boolean;
  size?: FieldSizeWithNumber;
  value?: string;
}

export function PhoneInput(props: PhoneInputProps) {
  const {
    value: valueProp,
    defaultValue,
    defaultCountry,
    country: countryProp,
    onValueChange,
    onCountryChange,
    countries = getCountries(),
    name,
    placeholder = "Enter phone number",
    disabled,
    required,
    readOnly,
    invalid,
    showFlag = true,
    size = "default",
    className,
    render,
    id,
    ref,
    ...rootProps
  } = props;

  const instanceId = useId();
  const rootId = id ?? instanceId;

  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [formTrigger, setFormTrigger] = useState<RootElement | null>(null);
  const composedRef = useComposedRefs(ref, rootRef, (node) =>
    setFormTrigger(node)
  );
  const isFormControl = formTrigger ? !!formTrigger.closest("form") : true;

  const listenersRef = useLazyRef(() => new Set<() => void>());
  const stateRef = useLazyRef<StoreState>(() => {
    const initialValue = valueProp ?? defaultValue ?? "";
    const initialCountry = countryProp ?? defaultCountry ?? "";

    return {
      country: initialCountry,
      open: false,
      startsWithPlus: initialValue.startsWith("+"),
      value: initialValue,
    };
  });

  const propsRef = useAsRef({
    onCountryChange,
    onValueChange,
  });

  // kept: store identity is the cache key for useSyncExternalStore subscribers
  const store = useMemo<Store>(
    () => ({
      getState: () => stateRef.current,
      notify: () => {
        for (const cb of listenersRef.current) {
          cb();
        }
      },
      setState: (key, value) => {
        if (Object.is(stateRef.current[key], value)) return;

        if (key === "value" && typeof value === "string") {
          stateRef.current.value = value;
          propsRef.current.onValueChange?.(value);
        } else if (key === "country" && typeof value === "string") {
          stateRef.current.country = value;
          propsRef.current.onCountryChange?.(value);
        } else {
          stateRef.current[key] = value;
        }

        store.notify();
      },
      subscribe: (cb) => {
        listenersRef.current.add(cb);
        return () => listenersRef.current.delete(cb);
      },
    }),
    [listenersRef, stateRef, propsRef]
  );

  const value = usePhoneInput((state) => state.value, store);
  const country = usePhoneInput((state) => state.country, store);

  useIsomorphicLayoutEffect(() => {
    if (valueProp !== undefined) {
      store.setState("value", valueProp);
    }
  }, [valueProp]);

  useIsomorphicLayoutEffect(() => {
    if (countryProp !== undefined) {
      store.setState("country", countryProp);
    }
  }, [countryProp]);

  const startsWithPlus = usePhoneInput((state) => state.startsWithPlus, store);

  useEffect(() => {
    if (!value) return;

    const digits = value.slice(1).replace(/\D/g, "");
    const shouldDetect = startsWithPlus || digits.length >= 10;

    if (!shouldDetect) return;

    const detected = detectCountryFromNumber(value, countries);
    if (detected && detected.code !== country) {
      store.setState("country", detected.code);
    }
  }, [value, countries, country, store, startsWithPlus]);

  const contextValue: PhoneInputContextValue = {
    countries,
    disabled,
    inputRef,
    invalid,
    placeholder,
    readOnly,
    required,
    rootId,
    rootRef,
    showFlag,
    size,
  };

  const variantSize = typeof size === "string" ? size : "default";

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        "aria-invalid": invalid,
        className: cn(phoneInputVariants({ size: variantSize }), className),
        id: rootId,
        ref: composedRef,
        role: "group",
      },
      rootProps
    ),
    render,
    state: {
      disabled: disabled ? "" : undefined,
      invalid: invalid ? "" : undefined,
      readonly: readOnly ? "" : undefined,
      slot: "phone-input",
    },
  });

  return (
    <StoreContext.Provider value={store}>
      <PhoneInputContext.Provider value={contextValue}>
        {element}
        {isFormControl && (
          <VisuallyHiddenInput
            control={formTrigger}
            disabled={disabled}
            name={name}
            readOnly={readOnly}
            required={required}
            type="hidden"
            value={value}
          />
        )}
      </PhoneInputContext.Provider>
    </StoreContext.Provider>
  );
}

interface PhoneInputCountrySelectProps {
  className?: string;
  disabled?: boolean;
}

export function PhoneInputCountrySelect(props: PhoneInputCountrySelectProps) {
  const { disabled: disabledProp, className } = props;

  const { countries, inputRef, rootRef, disabled, showFlag } =
    usePhoneInputContext(COUNTRY_SELECT_NAME);
  const store = useStoreContext(COUNTRY_SELECT_NAME);
  const country = usePhoneInput((state) => state.country);
  const open = usePhoneInput((state) => state.open);

  const isDisabled = disabledProp || disabled;
  const countryContext = countries.find((c) => c.code === country) ?? null;

  return (
    <Combobox<Country>
      isItemEqualToValue={(a, b) => a.code === b.code}
      items={countries}
      itemToStringLabel={(c) => `${c.name} ${c.dialCode} ${c.code}`}
      onOpenChange={(o) => store.setState("open", o)}
      onValueChange={(c) => {
        if (!c) return;
        store.setState("country", c.code);
        requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      }}
      open={open}
      value={countryContext}
    >
      <ComboboxTrigger
        className={cn(
          // Layout & Size
          "flex h-full shrink-0 items-center gap-2 px-inset-3",
          // Shape & Border
          "rounded-l-md border-input border-r bg-transparent outline-none",
          // Typography
          "text-sm",
          // Transitions
          "transition-colors",
          // Hover state
          "hover:bg-accent hover:text-accent-foreground",
          // Focus state
          "ring-inset focus-visible:z-10",
          // Disabled state
          "disabled:disabled-state",
          className
        )}
        data-slot="phone-input-country-select"
        disabled={isDisabled}
      >
        {countryContext ? (
          showFlag &&
          countryContext.flag && (
            <div className="inline-flex w-6 justify-center text-base leading-tight">
              {countryContext.flag}
            </div>
          )
        ) : (
          <div className="h-4 w-6 rounded bg-muted" />
        )}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
      </ComboboxTrigger>
      <ComboboxPopup anchor={rootRef} className="w-(--anchor-width) min-w-75">
        <ComboboxInput
          className="has-focus-visible:surface-glow! rounded-b-none border-x-0 border-t-0 has-focus-visible:border-input! has-focus-visible:ring-0!"
          placeholder="Search country..."
        />
        <ComboboxList className="max-h-80">
          {(c: Country) => (
            <ComboboxItem indicator="end" key={c.code} value={c}>
              {showFlag && (
                <span className="inline-flex w-5 shrink-0 justify-center text-base leading-tight">
                  {c.flag}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <span className="shrink-0 in-data-highlighted:text-accent-foreground/70 text-muted-foreground">
                {c.dialCode}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty>No country found.</ComboboxEmpty>
      </ComboboxPopup>
    </Combobox>
  );
}

export function PhoneInputField(props: ComponentProps<"input">) {
  const {
    onChange: onChangeProp,
    className,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    id,
    ref,
    ...inputProps
  } = props;

  const autoId = useId();
  const inputId = id ?? autoId;

  const {
    inputRef,
    disabled,
    invalid,
    readOnly,
    required,
    placeholder,
    countries,
    size,
  } = usePhoneInputContext(FIELD_NAME);
  const store = useStoreContext(FIELD_NAME);
  const value = usePhoneInput((state) => state.value);

  const composedRef = useComposedRefs(ref, inputRef);

  const onChangeRef = useAsRef(onChangeProp);

  const isDisabled = disabledProp || disabled;
  const isReadOnly = readOnlyProp || readOnly;
  const isRequired = requiredProp || required;

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isDisabled || isReadOnly) return;

    onChangeRef.current?.(event);
    if (event.defaultPrevented) return;

    const inputValue = event.target.value;

    const startsWithPlus = inputValue.startsWith("+");
    const digits = inputValue.replace(/\D/g, "");
    const newValue = digits ? `+${digits}` : startsWithPlus ? "+" : "";
    store.setState("startsWithPlus", startsWithPlus);
    store.setState("value", newValue);
  };

  const displayValue = formatPhoneNumber(value, countries);

  return (
    <input
      aria-invalid={invalid}
      aria-label={
        (inputProps["aria-label"] ?? inputProps["aria-labelledby"])
          ? undefined
          : placeholder
      }
      aria-required={isRequired}
      data-slot="phone-input-field"
      disabled={isDisabled}
      id={inputId}
      inputMode="tel"
      readOnly={isReadOnly}
      required={isRequired}
      type="tel"
      {...inputProps}
      className={cn(
        inputInnerClass({ size }),
        "h-full flex-1 bg-transparent",
        className
      )}
      onChange={onChange}
      placeholder={placeholder}
      ref={composedRef}
      value={displayValue}
    />
  );
}
