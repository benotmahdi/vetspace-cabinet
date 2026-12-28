import React, { useState } from 'react';
import { Modal } from './Modal.jsx';
import { useApp } from '../../data/store.jsx';

const SPECIES_OPTIONS = ['dog', 'cat', 'bird', 'rabbit', 'livestock', 'other'];

export function QuickClientModal({ open, onClose, onCreated, requirePet = false, defaultBranchId = null }) {
  const { t, actions, notifyToast } = useApp();
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('dog');
  const [breed, setBreed] = useState('');
  const [sex, setSex] = useState('unknown');
  const [weightKg, setWeightKg] = useState('');
  const [allergies, setAllergies] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!ownerName.trim()) return;
    if (requirePet && !petName.trim()) return;
    const result = actions.createOwnerWithPet({
      owner: { fullName: ownerName, phone, address, branchId: defaultBranchId },
      pet: petName.trim()
        ? { name: petName, species, breed, sex, weightKg, allergies }
        : null
    });
    notifyToast(`${ownerName}${petName ? ` — ${petName}` : ''} ✓`);
    setOwnerName('');
    setPhone('');
    setAddress('');
    setPetName('');
    setSpecies('dog');
    setBreed('');
    setSex('unknown');
    setWeightKg('');
    setAllergies('');
    onCreated?.(result);
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('newOwnerPet')}
      maxWidth="max-w-md"
      footer={
        <>
          <button type="button" onClick={onClose} className="vs-btn-secondary">
            {t('cancel')}
          </button>
          <button type="submit" form="quick-client-form" className="vs-btn-primary">
            {t('save')}
          </button>
        </>
      }
    >
      <form id="quick-client-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="vs-label">{t('ownerName')} *</label>
            <input
              className="vs-input"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="ex: Karima Benali"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="vs-label">{t('phone')}</label>
            <input
              className="vs-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0550..."
            />
          </div>
          <div>
            <label className="vs-label">{t('address')}</label>
            <input
              className="vs-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alger..."
            />
          </div>
        </div>

        <div className="pt-3 border-t border-hairline">
          <p className="text-xs font-bold text-vet-800 dark:text-vet-300 mb-3">
            {t('petName')} {!requirePet && <span className="font-normal text-soft">({t('optional')})</span>}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="vs-label">{t('petName')} {requirePet ? '*' : ''}</label>
              <input
                className="vs-input"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="ex: Luna"
                required={requirePet}
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="vs-label">{t('species')}</label>
              <select className="vs-input" value={species} onChange={(e) => setSpecies(e.target.value)}>
                {SPECIES_OPTIONS.map((sp) => (
                  <option key={sp} value={sp}>
                    {t(`species_${sp}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="vs-label">{t('breed')}</label>
              <input className="vs-input" value={breed} onChange={(e) => setBreed(e.target.value)} />
            </div>
            <div>
              <label className="vs-label">{t('sex')}</label>
              <select className="vs-input" value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="unknown">{t('sex_unknown')}</option>
                <option value="male">{t('sex_male')}</option>
                <option value="female">{t('sex_female')}</option>
              </select>
            </div>
            <div>
              <label className="vs-label">{t('weightKg')}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="vs-input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
            <div>
              <label className="vs-label">{t('allergies')}</label>
              <input
                className="vs-input"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
