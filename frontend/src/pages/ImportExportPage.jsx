import React, { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Upload, Download, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { dataApi } from '../services/api';
import { Card, Button, Badge } from '../components/common';
import { downloadBlob } from '../utils/helpers';

const ImportExportPage = () => {
  const [dragActive, setDragActive] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const importMutation = useMutation({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      return dataApi.importTrainers(formData);
    },
    onSuccess: (res) => {
      setImportResult(res.data.data);
      toast.success(`Import terminé: ${res.data.data.imported} importé(s)`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Erreur import')
  });

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        importMutation.mutate(file);
      } else {
        toast.error('Fichier CSV requis');
      }
    }
  }, [importMutation]);

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      importMutation.mutate(e.target.files[0]);
    }
  };

  const handleExport = async () => {
    try {
      const response = await dataApi.exportTrainers();
      downloadBlob(response.data, `formateurs_${new Date().toISOString().split('T')[0]}.csv`);
      toast.success('Export réussi');
    } catch {
      toast.error('Erreur export');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await dataApi.getTemplate();
      downloadBlob(response.data, 'template_import_formateurs.csv');
      toast.success('Template téléchargé');
    } catch {
      toast.error('Erreur téléchargement');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Import / Export</h1>
        <p className="text-dark-400 mt-1">Importez ou exportez vos données de formateurs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Section */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary-600/20 flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Import CSV</h2>
              <p className="text-dark-400 text-sm">Importez des formateurs depuis un fichier CSV</p>
            </div>
          </div>

          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              dragActive ? 'border-primary-500 bg-primary-500/10' : 'border-dark-600 hover:border-dark-500'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 text-dark-400 mx-auto mb-4" />
            <p className="text-white mb-2">Glissez-déposez votre fichier CSV ici</p>
            <p className="text-dark-400 text-sm mb-4">ou</p>
            <label className="cursor-pointer">
              <span className="btn-primary px-4 py-2 rounded-lg">Parcourir</span>
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Button variant="ghost" icon={Download} onClick={handleDownloadTemplate}>
              Télécharger le template
            </Button>
            {importMutation.isPending && <span className="text-dark-400">Import en cours...</span>}
          </div>

          {/* Import Results */}
          {importResult && (
            <div className="mt-6 p-4 bg-dark-700/50 rounded-lg">
              <h3 className="text-white font-medium mb-3">Résultat de l'import</h3>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{importResult.total}</p>
                  <p className="text-dark-400 text-sm">Total lignes</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-400">{importResult.imported}</p>
                  <p className="text-dark-400 text-sm">Importés</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-400">{importResult.skipped}</p>
                  <p className="text-dark-400 text-sm">Ignorés</p>
                </div>
              </div>

              {importResult.details?.imported?.length > 0 && (
                <div className="mb-3">
                  <p className="text-green-400 text-sm font-medium mb-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Importés avec succès
                  </p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {importResult.details.imported.map((item, i) => (
                      <p key={i} className="text-dark-300 text-sm">Ligne {item.line}: {item.name}</p>
                    ))}
                  </div>
                </div>
              )}

              {importResult.details?.skipped?.length > 0 && (
                <div>
                  <p className="text-red-400 text-sm font-medium mb-2 flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> Ignorés
                  </p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {importResult.details.skipped.map((item, i) => (
                      <p key={i} className="text-dark-300 text-sm">Ligne {item.line}: {item.reason}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Export Section */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-green-600/20 flex items-center justify-center">
              <Download className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Export CSV</h2>
              <p className="text-dark-400 text-sm">Exportez tous les formateurs en CSV</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-dark-700/50 rounded-lg">
              <h3 className="text-white font-medium mb-2">Données exportées</h3>
              <ul className="text-dark-400 text-sm space-y-1">
                <li>• Informations personnelles (nom, email, téléphone...)</li>
                <li>• Informations contractuelles (type, taux, heures...)</li>
                <li>• Statut actuel</li>
                <li>• Filières et compétences</li>
              </ul>
            </div>

            <Button variant="primary" icon={Download} onClick={handleExport} className="w-full">
              Exporter tous les formateurs
            </Button>
          </div>

          {/* Format Info */}
          <div className="mt-6 p-4 border border-dark-700 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
              <div>
                <h3 className="text-white font-medium mb-1">Format CSV</h3>
                <p className="text-dark-400 text-sm">
                  Les fichiers utilisent le séparateur point-virgule (;) et l'encodage UTF-8 avec BOM pour une compatibilité Excel optimale.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Help Section */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Guide d'import</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <h3 className="text-white font-medium mb-2">1. Téléchargez le template</h3>
            <p className="text-dark-400 text-sm">Utilisez le template fourni pour vous assurer que vos données sont au bon format.</p>
          </div>
          <div>
            <h3 className="text-white font-medium mb-2">2. Remplissez vos données</h3>
            <p className="text-dark-400 text-sm">Les champs obligatoires sont : firstName, lastName, email. Les autres sont optionnels.</p>
          </div>
          <div>
            <h3 className="text-white font-medium mb-2">3. Importez le fichier</h3>
            <p className="text-dark-400 text-sm">Glissez-déposez ou sélectionnez votre fichier. Les doublons (emails) seront ignorés.</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-dark-700/50 rounded-lg">
          <h3 className="text-white font-medium mb-2">Colonnes du fichier CSV</h3>
          <div className="flex flex-wrap gap-2">
            {['firstName*', 'lastName*', 'email*', 'phone', 'city', 'postalCode', 'contractType', 'hourlyRate', 'totalHoursAllocated', 'status'].map((col) => (
              <Badge key={col} variant={col.includes('*') ? 'info' : 'neutral'}>{col.replace('*', '')}</Badge>
            ))}
          </div>
          <p className="text-dark-400 text-sm mt-2">* Champs obligatoires</p>
        </div>
      </Card>
    </div>
  );
};

export default ImportExportPage;
