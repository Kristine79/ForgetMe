import React, { useState, useEffect } from "react";
import {
  Phone,
  Users,
  Shield,
  Trash2,
  Plus,
  AlertCircle,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { db, subscribe } from "../utils/db";
import { SupportContact } from "../types";

export default function SupportTab() {
  const { t } = useTranslation();
  const [contacts, setContacts] = useState<SupportContact[]>([]);
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [relationship, setRelationship] = useState<string>("Best Friend");
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string>("");

  useEffect(() => {
    setContacts(db.getContacts());
    return subscribe("contacts", () => {
      setContacts(db.getContacts());
    });
  }, []);

  const resetForm = () => {
    setName("");
    setPhone("");
    setRelationship("Best Friend");
    setEditingId(null);
    setFormError("");
    setShowAddForm(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || isSaving) return;
    setFormError("");

    if (!editingId && contacts.length >= 3) {
      setFormError(t(
        "You can save up to 3 contacts. Edit an existing contact to make changes.",
        "Можно сохранить до 3 контактов. Чтобы изменить данные, отредактируйте существующий контакт."
      ));
      return;
    }

    setIsSaving(true);
    try {
      db.saveContact({
        id: editingId || undefined,
        name: name.trim(),
        phone: phone.trim(),
        relationship,
      });
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (contact: SupportContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship);
    setFormError("");
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    const ok = window.confirm(t("Delete this contact?", "Удалить этот контакт?"));
    if (!ok) return;
    db.deleteContact(id);
    if (editingId === id) resetForm();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8" id="support-tab-container">
      {/* Header card */}
      <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-6 text-text-main flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-brand">
            <Users strokeWidth={1.5} className="w-5 h-5" />
            <h1 className="text-xl font-display leading-[1.35]">
              {t("Local Support Circle", "Local Support Circle")}
            </h1>
          </div>
          <h2 className="text-3xl md:text-4xl font-display tracking-tight leading-[1.35]">
            {t(
              "Your Accountability Lifelines",
              "Your Accountability Lifelines",
            )}
          </h2>
          <p className="text-text-main/50 text-base leading-relaxed max-w-lg">
            {t(
              "When you're about to check an ex's profile, reaching out to a friend is the fastest way to shatter the obsessive loop. Save up to 3 trusted lifelines.",
              "When you're about to check an ex's profile, reaching out to a friend is the fastest way to shatter the obsessive loop. Save up to 3 trusted lifelines.",
            )}
          </p>
        </div>

        {contacts.length < 3 ? (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-5 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl text-sm font-bold shadow-lg shadow-brand/20 transition-all cursor-pointer shrink-0"
          >
            {showAddForm
              ? t("Cancel Contact", "Cancel Contact")
              : t("Add Accountability Lifeline", "Add Accountability Lifeline")}
          </button>
        ) : (
          <div className="bg-brand/10 border border-brand/20 text-brand text-sm px-4 py-3 rounded-2xl font-medium max-w-[200px] text-center">
            {t(
              "✨ Support Circle Full! (3 of 3)",
              "✨ Support Circle Full! (3 of 3)",
            )}
          </div>
        )}
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && contacts.length < 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border border-brand/20 p-5 text-text-main"
          >
            <form onSubmit={handleAdd} className="space-y-4">
              <h3 className="text-base font-semibold text-brand">
                {editingId
                  ? t("Edit contact", "Редактировать контакт")
                  : t("Add Trusted Accountability Partner", "Add Trusted Accountability Partner")}
              </h3>
              {formError && <p className="text-sm text-red-400">{formError}</p>}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-text-main/50 font-medium mb-1">
                    {t("Full Name / Tag", "Full Name / Tag")}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t(
                      "e.g. Sarah J. (Best Friend)",
                      "e.g. Sarah J. (Best Friend)",
                    )}
                    className="w-full text-sm px-3 py-2 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-main/50 font-medium mb-1">
                    {t(
                      "Phone Number (direct SMS/Call)",
                      "Phone Number (direct SMS/Call)",
                    )}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 555-0192"
                    className="w-full text-sm px-3 py-2 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-main/50 font-medium mb-1">
                    {t("Relationship", "Relationship")}
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full text-sm px-3 py-2 bg-bg-inner border border-white/5 rounded-2xl text-text-main focus:outline-none focus:border-brand"
                  >
                    <option value="Best Friend" className="bg-bg-card">
                      {t("Best Friend", "Best Friend")}
                    </option>
                    <option value="Sibling" className="bg-bg-card">{t("Sibling", "Sibling")}</option>
                    <option value="Parent" className="bg-bg-card">{t("Parent", "Parent")}</option>
                    <option value="Therapist / Counselor" className="bg-bg-card">
                      {t("Therapist / Counselor", "Therapist / Counselor")}
                    </option>
                    <option value="Sponsor" className="bg-bg-card">{t("Sponsor", "Sponsor")}</option>
                    <option value="Close Friend" className="bg-bg-card">
                      {t("Close Friend", "Close Friend")}
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-bg-inner/80 hover:bg-bg-inner rounded-2xl text-sm font-semibold"
                >
                  {t("Cancel", "Отмена")}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-brand hover:bg-brand-dark disabled:opacity-60 rounded-2xl text-sm font-semibold shadow-md text-white"
                >
                  {isSaving ? t("Saving...", "Сохранение...") : editingId ? t("Save changes", "Сохранить изменения") : t("Save Partner", "Save Partner")}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Support Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border border-white/5 p-5 text-text-main relative group flex flex-col justify-between shadow-lg hover:shadow-xl transition-shadow min-h-[180px]"
            id={`support-card-${contact.id}`}
          >
            <div className="absolute top-4 right-4 flex items-center gap-1">
              <button
                onClick={() => handleEdit(contact)}
                className="px-2 py-1.5 text-xs font-semibold text-text-main/50 hover:text-brand hover:bg-brand/10 rounded-xl transition-colors cursor-pointer"
                title={t("Edit contact", "Редактировать")}
              >
                {t("Edit", "Ред.")}
              </button>
              <button
                onClick={() => handleDelete(contact.id)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-text-main/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                title={t("Delete contact", "Удалить контакт")}
                aria-label={t("Delete contact", "Удалить контакт")}
              >
                <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <span className="bg-brand/10 border border-brand/10 px-2.5 py-0.5 rounded-full text-[10px] text-brand font-semibold tracking-wide">
                {t(contact.relationship, contact.relationship)}
              </span>

              <h3 className="text-2xl font-display text-text-main mt-2.5 leading-[1.35]">
                {contact.name}
              </h3>
              <p className="text-sm font-mono text-text-main/40 mt-0.5">
                {contact.phone}
              </p>
            </div>

            {/* Tap targets: minimum touch targets 44px as specified! */}
            <div className="flex gap-3 mt-6">
              <a
                href={`tel:${contact.phone}`}
                className="flex-1 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-brand/15 min-h-[44px]"
                id={`call-partner-${contact.id}`}
              >
                <Phone className="w-4 h-4" />{" "}
                {t("Call Partner", "Call Partner")}
              </a>
              <a
                href={`sms:${contact.phone}`}
                className="flex-1 py-3 bg-bg-inner hover:bg-bg-inner/80 text-text-main rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5 border border-white/5 transition-colors min-h-[44px]"
                id={`sms-partner-${contact.id}`}
              >
                <MessageCircle className="w-4 h-4" />{" "}
                {t("Send Text", "Send Text")}
              </a>
            </div>
          </div>
        ))}

        {contacts.length === 0 && !showAddForm && (
          <div className="col-span-1 md:col-span-3 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border border-dashed border-white/10 p-12 text-center text-text-main/30">
            <Users strokeWidth={1.5} className="w-12 h-12 mx-auto text-text-main/10 mb-3 animate-pulse" />
            <h3 className="text-base font-semibold text-text-main/40">
              {t("No Lifelines Added Yet", "No Lifelines Added Yet")}
            </h3>
            <p className="text-sm text-text-main/30 mt-1.5 leading-relaxed max-w-sm mx-auto">
              {t(
                "Add up to 3 trusted partners. During your next intense urge, you can trigger calls or pre-written text checks instantly.",
                "Add up to 3 trusted partners. During your next intense urge, you can trigger calls or pre-written text checks instantly.",
              )}
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="mt-4 px-4 py-2 bg-brand/15 hover:bg-brand/25 border border-brand/20 text-brand rounded-2xl text-sm font-bold"
            >
              {t(
                "Add Your First Support Contact",
                "Add Your First Support Contact",
              )}
            </button>
          </div>
        )}
      </div>

      {/* Safety Notice Card */}
      <div className="bg-bg-card shadow-inner rounded-2xl border border-white/5 p-4 flex gap-3 text-sm text-text-main/40">
        <Shield strokeWidth={1.5} className="w-5 h-5 text-brand shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-text-main/50">
            {t(
              "Privacy & Support Circle Security",
              "Privacy & Support Circle Security",
            )}
          </p>
          <p>
            {t(
              "Your support circle contacts are stored 100% locally in your browser's IndexedDB / storage. They are never sent to a server, never synced to any cloud, and are completely private to your device.",
              "Your support circle contacts are stored 100% locally in your browser's IndexedDB / storage. They are never sent to a server, never synced to any cloud, and are completely private to your device.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
