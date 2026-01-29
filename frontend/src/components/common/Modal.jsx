import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '../../utils/helpers';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        </Transition.Child>
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className={cn('w-full transform rounded-2xl bg-dark-800 border border-dark-700 shadow-2xl', sizes[size])}>
                {title && (
                  <div className="flex items-center justify-between px-6 py-4 border-b border-dark-700">
                    <Dialog.Title className="text-lg font-semibold text-white">{title}</Dialog.Title>
                    <button onClick={onClose} className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700"><X className="w-5 h-5" /></button>
                  </div>
                )}
                <div className="p-6">{children}</div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export const ConfirmModal = ({ isOpen, onClose, onConfirm, title = 'Confirmer', message, confirmText = 'Confirmer', isLoading }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="space-y-6">
      <p className="text-dark-300">{message}</p>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-lg bg-dark-700 text-white hover:bg-dark-600 disabled:opacity-50">Annuler</button>
        <button onClick={onConfirm} disabled={isLoading} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50">{isLoading ? 'Chargement...' : confirmText}</button>
      </div>
    </div>
  </Modal>
);

export default Modal;
