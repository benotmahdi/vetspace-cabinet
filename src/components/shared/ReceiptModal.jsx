import React, { useState } from 'react';
import { FileText, Printer, Receipt } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { useApp } from '../../data/store.jsx';
import { formatDateTime, formatDzd } from '../../utils/logic.js';

export function ReceiptModal({ sale, open, onClose }) {
  const { state, t, lang } = useApp();
  const [mode, setMode] = useState('receipt'); // 'receipt' (80mm) | 'a4'

  if (!sale || !state) return null;

  const branch = state.branches.find((b) => b.id === sale.branchId);
  const owner = sale.ownerId ? state.owners.find((o) => o.id === sale.ownerId) : null;
  const pet = sale.petId ? state.pets.find((p) => p.id === sale.petId) : null;
  const vet = sale.vetId ? state.staff.find((s) => s.id === sale.vetId) : null;
  const cashier = sale.cashierId ? state.staff.find((s) => s.id === sale.cashierId) : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={mode === 'receipt' ? `${t('receiptTitle')} — ${sale.code}` : `${t('invoiceTitle')} — ${sale.code}`}
        maxWidth={mode === 'receipt' ? 'max-w-sm' : 'max-w-2xl'}
        footer={
          <>
            <div className="flex items-center gap-1 me-auto bg-slate-100 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setMode('receipt')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  mode === 'receipt' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" /> {t('receipt80mm')}
              </button>
              <button
                type="button"
                onClick={() => setMode('a4')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  mode === 'a4' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> {t('invoiceA4')}
              </button>
            </div>
            <button type="button" onClick={onClose} className="vs-btn-secondary">
              {t('close')}
            </button>
            <button type="button" onClick={handlePrint} className="vs-btn-primary">
              <Printer className="w-4 h-4" />
              {t('print')}
            </button>
          </>
        }
      >
        <ReceiptDocument
          mode={mode}
          sale={sale}
          branch={branch}
          owner={owner}
          pet={pet}
          vet={vet}
          cashier={cashier}
          t={t}
          lang={lang}
        />
      </Modal>

      {/* Dedicated clean printable surface */}
      {open && (
        <div className={`print-only ${mode === 'receipt' ? 'print-area-receipt' : 'print-area-a4'}`}>
          <ReceiptDocument
            mode={mode}
            sale={sale}
            branch={branch}
            owner={owner}
            pet={pet}
            vet={vet}
            cashier={cashier}
            t={t}
            lang={lang}
          />
        </div>
      )}
    </>
  );
}

function ReceiptDocument({ mode, sale, branch, owner, pet, vet, cashier, t, lang }) {
  const isReceipt = mode === 'receipt';
  return (
    <div
      className={`bg-white text-slate-900 ${
        isReceipt ? 'text-xs font-mono space-y-3 p-1' : 'text-sm space-y-6 p-4 border border-hairline rounded-xl'
      }`}
    >
      <div className={isReceipt ? 'text-center border-b border-dashed border-slate-300 pb-3' : 'flex items-start justify-between border-b border-hairline pb-4'}>
        <div>
          <p className={isReceipt ? 'font-bold text-base tracking-tight' : 'font-bold text-xl text-vet-800'}>
            {t('appName')}
          </p>
          <p className="text-slate-600 text-[11px]">{branch?.name || t('tagline')}</p>
          {branch?.address && <p className="text-slate-500 text-[11px]">{branch.address}</p>}
          {branch?.phone && <p className="text-slate-500 text-[11px]">{branch.phone}</p>}
        </div>
        <div className={isReceipt ? 'mt-2 text-[11px]' : 'text-end text-xs text-slate-600'}>
          <p className="font-bold text-slate-900">{isReceipt ? t('receiptTitle') : t('invoiceTitle')}</p>
          <p className="font-mono font-semibold">{sale.code}</p>
          <p>{formatDateTime(sale.createdAt, lang)}</p>
        </div>
      </div>

      <div className={isReceipt ? 'text-[11px] space-y-0.5' : 'grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-xl'}>
        <div>
          <span className="text-slate-500">{t('ownerName')}: </span>
          <span className="font-semibold">{owner?.fullName || t('walkInClient')}</span>
          {owner?.phone && <span className="block text-slate-500">{owner.phone}</span>}
        </div>
        {pet && (
          <div>
            <span className="text-slate-500">{t('petName')}: </span>
            <span className="font-semibold">{pet.name}</span>
          </div>
        )}
        {vet && (
          <div>
            <span className="text-slate-500">{t('attendingVet')}: </span>
            <span className="font-semibold">{vet.fullName}</span>
          </div>
        )}
        {cashier && (
          <div>
            <span className="text-slate-500">{t('role_vendor')}: </span>
            <span>{cashier.fullName}</span>
          </div>
        )}
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-slate-300 text-start text-[11px] text-slate-500">
            <th className="py-1.5 text-start font-semibold">{t('items')}</th>
            <th className="py-1.5 text-center font-semibold">Qté</th>
            <th className="py-1.5 text-end font-semibold">{t('netTotal')}</th>
          </tr>
        </thead>
        <tbody>
          {(sale.items || []).map((it, idx) => (
            <tr key={`${it.catalogId}-${idx}`} className="border-b border-dashed border-slate-200">
              <td className="py-2 pe-2">
                <p className="font-medium">{it.name}</p>
                <p className="text-[10px] text-slate-500 tabular-nums">{formatDzd(it.unitPriceDzd, lang)}</p>
              </td>
              <td className="py-2 text-center tabular-nums">{it.qty}</td>
              <td className="py-2 text-end font-semibold tabular-nums whitespace-nowrap">
                {formatDzd(it.unitPriceDzd * it.qty, lang)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-1 text-xs pt-1 border-t border-slate-300">
        <div className="flex justify-between">
          <span className="text-slate-500">{t('subtotal')}</span>
          <span className="tabular-nums">{formatDzd(sale.subtotalDzd, lang)}</span>
        </div>
        {sale.discountDzd > 0 && (
          <div className="flex justify-between text-amber-700">
            <span>{t('discount')}</span>
            <span className="tabular-nums">-{formatDzd(sale.discountDzd, lang)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-sm pt-1 border-t border-dashed border-slate-300">
          <span>{t('netTotal')}</span>
          <span className="tabular-nums">{formatDzd(sale.netTotalDzd, lang)}</span>
        </div>
        <div className="flex justify-between text-emerald-700">
          <span>{t('paid')} ({t(`method_${sale.paymentMethod}`)})</span>
          <span className="tabular-nums font-semibold">{formatDzd(sale.paidDzd, lang)}</span>
        </div>
        {sale.dueDzd > 0 && (
          <div className="flex justify-between text-rose-700 font-bold">
            <span>{t('remaining')}</span>
            <span className="tabular-nums">{formatDzd(sale.dueDzd, lang)}</span>
          </div>
        )}
      </div>

      <p className="text-center text-[10px] text-slate-400 pt-3 border-t border-dashed border-slate-200">
        {t('thankYou')}
      </p>
    </div>
  );
}
