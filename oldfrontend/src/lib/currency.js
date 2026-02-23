import { useState, useEffect } from 'react'
import { api } from './api'

const CACHE_KEY = 'exchange_rates'
const CACHE_TTL = 12 * 60 * 60 * 1000 // 12 hours

const TZ_CURRENCY = {
  'Africa/Johannesburg': 'ZAR', 'Africa/Harare': 'ZAR',
  'Africa/Lagos': 'NGN', 'Africa/Accra': 'GHS',
  'Africa/Nairobi': 'KES', 'Africa/Cairo': 'EGP',
  'Africa/Gaborone': 'BWP', 'Africa/Windhoek': 'ZAR',
  'Africa/Maputo': 'ZAR', 'Africa/Lusaka': 'ZAR',
  'Europe/London': 'GBP', 'Europe/Dublin': 'EUR',
  'Europe/Paris': 'EUR', 'Europe/Berlin': 'EUR',
  'Europe/Rome': 'EUR', 'Europe/Madrid': 'EUR',
  'Europe/Amsterdam': 'EUR', 'Europe/Brussels': 'EUR',
  'Europe/Vienna': 'EUR', 'Europe/Helsinki': 'EUR',
  'Europe/Lisbon': 'EUR', 'Europe/Athens': 'EUR',
  'Europe/Stockholm': 'SEK', 'Europe/Oslo': 'NOK',
  'Europe/Warsaw': 'PLN', 'Europe/Zurich': 'CHF',
  'Europe/Istanbul': 'TRY',
  'America/New_York': 'USD', 'America/Chicago': 'USD',
  'America/Denver': 'USD', 'America/Los_Angeles': 'USD',
  'America/Phoenix': 'USD', 'America/Anchorage': 'USD',
  'America/Toronto': 'CAD', 'America/Vancouver': 'CAD',
  'America/Mexico_City': 'MXN', 'America/Sao_Paulo': 'BRL',
  'America/Buenos_Aires': 'USD', 'America/Bogota': 'USD',
  'Asia/Tokyo': 'JPY', 'Asia/Shanghai': 'CNY',
  'Asia/Hong_Kong': 'HKD', 'Asia/Singapore': 'SGD',
  'Asia/Seoul': 'KRW', 'Asia/Bangkok': 'THB',
  'Asia/Jakarta': 'IDR', 'Asia/Manila': 'PHP',
  'Asia/Karachi': 'PKR', 'Asia/Dhaka': 'BDT',
  'Asia/Kolkata': 'INR', 'Asia/Calcutta': 'INR',
  'Asia/Dubai': 'AED', 'Asia/Riyadh': 'AED',
  'Australia/Sydney': 'AUD', 'Australia/Melbourne': 'AUD',
  'Australia/Perth': 'AUD', 'Australia/Brisbane': 'AUD',
  'Pacific/Auckland': 'NZD',
}

const CURRENCY_NAMES = {
  ZAR: 'South African Rand',  EUR: 'Euro',           AUD: 'Australian Dollar',
  GBP: 'British Pound',       CAD: 'Canadian Dollar', JPY: 'Japanese Yen',
  CNY: 'Chinese Yuan',        CHF: 'Swiss Franc',     INR: 'Indian Rupee',
  BRL: 'Brazilian Real',      NGN: 'Nigerian Naira',  KES: 'Kenyan Shilling',
  MXN: 'Mexican Peso',        SGD: 'Singapore Dollar', HKD: 'Hong Kong Dollar',
  NZD: 'New Zealand Dollar',  SEK: 'Swedish Krona',   NOK: 'Norwegian Krone',
  PLN: 'Polish Zloty',        BWP: 'Botswana Pula',   TRY: 'Turkish Lira',
  EGP: 'Egyptian Pound',      AED: 'UAE Dirham',      KRW: 'South Korean Won',
  THB: 'Thai Baht',           IDR: 'Indonesian Rupiah', PHP: 'Philippine Peso',
  PKR: 'Pakistani Rupee',     BDT: 'Bangladeshi Taka', GHS: 'Ghanaian Cedi',
  USD: 'US Dollar',
}

const CURRENCY_COUNTRY = {
  ZAR: 'ZA', USD: 'US', EUR: 'EU', GBP: 'GB', AUD: 'AU', CAD: 'CA',
  JPY: 'JP', CNY: 'CN', CHF: 'CH', INR: 'IN', BRL: 'BR', NGN: 'NG',
  KES: 'KE', MXN: 'MX', SGD: 'SG', HKD: 'HK', NZD: 'NZ', SEK: 'SE',
  NOK: 'NO', PLN: 'PL', BWP: 'BW', TRY: 'TR', EGP: 'EG', AED: 'AE',
  KRW: 'KR', THB: 'TH', IDR: 'ID', PHP: 'PH', PKR: 'PK', BDT: 'BD',
  GHS: 'GH',
}

export function getFlag(currencyCode) {
  const cc = CURRENCY_COUNTRY[currencyCode]
  if (!cc) return ''
  return String.fromCodePoint(
    ...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  )
}

export const POPULAR_CURRENCIES = [
  'ZAR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'INR', 'NGN',
  'KES', 'BRL', 'JPY', 'CHF', 'SGD', 'NZD', 'AED', 'GHS', 'BWP',
]

export function getCurrencyName(code) {
  return CURRENCY_NAMES[code] || code
}

export function detectCurrency() {
  const saved = localStorage.getItem('preferred_currency')
  if (saved) return saved
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return TZ_CURRENCY[tz] || 'USD'
  } catch {
    return 'USD'
  }
}

function getCachedRates() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const cached = JSON.parse(raw)
    if (Date.now() - cached.ts < CACHE_TTL) return cached.data
  } catch { /* ignore */ }
  return null
}

function setCachedRates(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch { /* ignore */ }
}

/**
 * Convert ZAR cents to a target currency amount.
 * rates = { ZAR: 16.17, EUR: 0.85, ... } (all relative to 1 USD)
 */
export function convertZARCents(zarCents, targetCurrency, rates) {
  if (!rates || !rates.ZAR) return null
  if (targetCurrency === 'ZAR') return zarCents / 100
  const targetRate = targetCurrency === 'USD' ? 1 : rates[targetCurrency]
  if (!targetRate) return null
  return (zarCents / 100) / rates.ZAR * targetRate
}

export function formatCurrency(amount, currency) {
  if (amount == null) return '—'
  try {
    const decimals = ['JPY', 'KRW', 'IDR', 'PKR', 'BDT'].includes(currency) ? 0 : 2
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

/**
 * Format a ZAR cents price in the given currency.
 * Convenience wrapper around convertZARCents + formatCurrency.
 */
export function formatPrice(zarCents, currency, rates) {
  if (zarCents === 0) return 'Free'
  const converted = convertZARCents(zarCents, currency, rates)
  return formatCurrency(converted, currency)
}

export function useCurrency() {
  const [currency, setCurrencyState] = useState(() => detectCurrency())
  const [rates, setRates] = useState(() => getCachedRates())
  const [loading, setLoading] = useState(!rates)

  function setCurrency(c) {
    setCurrencyState(c)
    localStorage.setItem('preferred_currency', c)
  }

  useEffect(() => {
    const cached = getCachedRates()
    if (cached) {
      setRates(cached)
      setLoading(false)
      return
    }
    let cancelled = false
    api('/exchange-rates/latest')
      .then((res) => {
        if (cancelled) return
        if (res.rates) {
          setRates(res.rates)
          setCachedRates(res.rates)
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return {
    currency,
    setCurrency,
    rates,
    loading,
    format: (zarCents) => formatPrice(zarCents, currency, rates),
  }
}
