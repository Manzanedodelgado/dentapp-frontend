import React, { useEffect, useState } from 'react';
import { 
  Plus, Search, Filter, FileText, TrendingUp, 
  Euro, Clock, CheckCircle, XCircle, QrCode,
  Download, Send, CreditCard, Building2, Smartphone
} from 'lucide-react';
import { facturasAPI, patientsAPI } from '../services/api';

export default function Facturacion() {
  const [activeTab, setActiveTab] = useState('lista');
  const [facturas, setFacturas] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [showNewFacturaModal, setShowNewFacturaModal] = useState(false);
  const [selectedFactura, setSelectedFactura] = useState(null);

  useEffect(() => {
    if (activeTab === 'lista') {
      loadFacturas();
    } else if (activeTab === 'dashboard') {
      loadDashboard();
    }
  }, [activeTab, estadoFiltro]);

  const loadFacturas = async () => {
    try {
      const params = {};
      if (estadoFiltro) params.estado = estadoFiltro;
      const response = await facturasAPI.list(params);
      setFacturas(response.data);
    } catch (error) {
      console.error('Error loading facturas:', error);
    }
  };

  const loadDashboard = async () => {
    try {
      const response = await facturasAPI.dashboard();
      setDashboard(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      'borrador': { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Borrador' },
      'emitida': { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Emitida' },
      'pagada': { bg: 'bg-green-100', text: 'text-green-700', label: 'Pagada' },
      'anulada': { bg: 'bg-red-100', text: 'text-red-700', label: 'Anulada' }
    };
    const badge = badges[estado] || badges['borrador'];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  return (
    <div className="p-12">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">
            Facturacion VERIFACTU
          </h1>
          <p className="text-neutral-600">
            Sistema completo de facturacion electronica normativa
          </p>
        </div>
        <button 
          className="btn-primary flex items-center gap-2"
          onClick={() => setShowNewFacturaModal(true)}
        >
          <Plus className="w-5 h-5" />
          Nueva Factura
        </button>
      </header>

      {/* Tabs */}
      <div className="mb-6 border-b border-neutral-200">
        <nav className="flex gap-6">
          {[
            { id: 'lista', label: 'Facturas', icon: FileText },
            { id: 'dashboard', label: 'Dashboard Financiero', icon: TrendingUp }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 pb-4 px-2 font-medium text-sm transition-colors
                  ${activeTab === tab.id 
                    ? 'text-primary-600 border-b-2 border-primary-600' 
                    : 'text-neutral-600 hover:text-neutral-800'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenido segun tab activo */}
      {activeTab === 'lista' && (
        <>
          {/* Filtros */}
          <div className="mb-6 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Buscar por numero, paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-base w-full pl-12"
              />
            </div>
            <select
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
              className="input-base w-48"
            >
              <option value="">Todos los estados</option>
              <option value="borrador">Borrador</option>
              <option value="emitida">Emitida</option>
              <option value="pagada">Pagada</option>
              <option value="anulada">Anulada</option>
            </select>
          </div>

          {/* Tabla de facturas */}
          <div className="card">
            <table className="w-full">
              <thead>
                <tr className="bg-neutral-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Numero
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Paciente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Fecha Emision
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Total
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {facturas.length > 0 ? (
                  facturas
                    .filter((f) => 
                      searchTerm === '' || 
                      f.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      f.receptor.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((factura, index) => (
                      <tr 
                        key={factura._id} 
                        className={`hover:bg-primary-50 transition-colors ${
                          index % 2 === 0 ? 'bg-white' : 'bg-neutral-50'
                        }`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-neutral-400" />
                            <span className="text-sm font-mono font-medium text-neutral-900">
                              {factura.numero}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-neutral-700">
                          {factura.receptor.nombre_completo}
                        </td>
                        <td className="px-4 py-4 text-sm text-neutral-600">
                          {formatDate(factura.fecha_emision)}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-neutral-900">
                          {formatCurrency(factura.total_factura)}
                        </td>
                        <td className="px-4 py-4">
                          {getEstadoBadge(factura.estado)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedFactura(factura)}
                              className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
                              title="Ver detalles"
                            >
                              <FileText className="w-4 h-4 text-neutral-600" />
                            </button>
                            {factura.estado === 'emitida' && (
                              <button
                                onClick={async () => {
                                  try {
                                    await facturasAPI.procesarPago(factura._id, 'transferencia');
                                    loadFacturas();
                                  } catch (error) {
                                    console.error('Error al procesar pago:', error);
                                  }
                                }}
                                className="p-1.5 hover:bg-green-50 rounded transition-colors"
                                title="Marcar como pagada"
                              >
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-12 text-center text-neutral-600">
                      No hay facturas registradas
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          {/* Metricas principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              icon={Euro}
              label="Ingresos Mes Actual"
              value={formatCurrency(dashboard.ingresos_mes_actual)}
              trend={
                dashboard.ingresos_mes_actual > dashboard.ingresos_mes_anterior
                  ? `+${(((dashboard.ingresos_mes_actual - dashboard.ingresos_mes_anterior) / dashboard.ingresos_mes_anterior) * 100).toFixed(1)}%`
                  : `${(((dashboard.ingresos_mes_actual - dashboard.ingresos_mes_anterior) / dashboard.ingresos_mes_anterior) * 100).toFixed(1)}%`
              }
              trendPositive={dashboard.ingresos_mes_actual > dashboard.ingresos_mes_anterior}
            />
            <MetricCard
              icon={TrendingUp}
              label="Ingresos Ano Actual"
              value={formatCurrency(dashboard.ingresos_anio_actual)}
            />
            <MetricCard
              icon={Clock}
              label="Facturas Pendientes"
              value={dashboard.facturas_pendientes}
              subtitle={formatCurrency(dashboard.importe_pendiente)}
            />
            <MetricCard
              icon={CheckCircle}
              label="Facturas Pagadas"
              value={dashboard.facturas_pagadas}
              subtitle={`${((dashboard.facturas_pagadas / dashboard.total_facturas) * 100).toFixed(1)}% del total`}
            />
          </div>

          {/* Graficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ingresos por mes */}
            <div className="card">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Ingresos Mensuales
              </h3>
              <div className="space-y-2">
                {dashboard.ingresos_por_mes.slice(-6).map((item) => (
                  <div key={item.mes} className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">{item.mes}</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatCurrency(item.ingresos)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ingresos por tratamiento */}
            <div className="card">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Top Tratamientos
              </h3>
              <div className="space-y-2">
                {dashboard.ingresos_por_tratamiento.slice(0, 6).map((item) => (
                  <div key={item.tratamiento} className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600 truncate flex-1">
                      {item.tratamiento}
                    </span>
                    <span className="text-sm font-semibold text-neutral-900 ml-2">
                      {formatCurrency(item.ingresos)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Estadisticas adicionales */}
          <div className="card">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Estadisticas Generales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-neutral-600 mb-1">Total Facturas</p>
                <p className="text-2xl font-bold text-neutral-900">{dashboard.total_facturas}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-600 mb-1">Valor Medio Factura</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {formatCurrency(dashboard.valor_medio_factura)}
                </p>
              </div>
              <div>
                <p className="text-sm text-neutral-600 mb-1">Tratamiento Mas Facturado</p>
                <p className="text-lg font-semibold text-neutral-900 truncate">
                  {dashboard.tratamiento_mas_facturado || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nueva Factura */}
      {showNewFacturaModal && (
        <NewFacturaModal
          onClose={() => setShowNewFacturaModal(false)}
          onSuccess={() => {
            setShowNewFacturaModal(false);
            loadFacturas();
          }}
        />
      )}

      {/* Modal Detalles Factura */}
      {selectedFactura && (
        <FacturaDetailsModal
          factura={selectedFactura}
          onClose={() => setSelectedFactura(null)}
          onUpdate={loadFacturas}
        />
      )}
    </div>
  );
}

// Componente MetricCard
function MetricCard({ icon: Icon, label, value, subtitle, trend, trendPositive }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-2">
        <div className="p-2 bg-primary-100 rounded-lg">
          <Icon className="w-5 h-5 text-primary-600" />
        </div>
        {trend && (
          <span className={`text-sm font-medium ${
            trendPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-sm text-neutral-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      {subtitle && <p className="text-xs text-neutral-500 mt-1">{subtitle}</p>}
    </div>
  );
}

// Modal Nueva Factura
function NewFacturaModal({ onClose, onSuccess }) {
  const [pacientes, setPacientes] = useState([]);
  const [formData, setFormData] = useState({
    paciente_id: '',
    lineas: [{ concepto: '', cantidad: 1, precio_unitario: 0, tipo_iva: '21', descuento: 0 }],
    forma_pago: 'transferencia',
    notas: ''
  });

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      const response = await patientsAPI.list({});
      setPacientes(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const paciente = pacientes.find(p => p._id === formData.paciente_id);
      if (!paciente) return;

      // Crear factura
      const facturaData = {
        numero: '', // Se genera automaticamente
        serie: 'A',
        fecha_emision: new Date().toISOString(),
        fecha_vencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias
        emisor: {
          nif: 'B12345678',
          razon_social: 'Clinica Dental Rubio Garcia SL',
          direccion: 'Calle Mayor 123',
          municipio: 'Madrid',
          codigo_postal: '28001',
          provincia: 'Madrid',
          email: 'facturacion@rubiogarciadental.com'
        },
        receptor: {
          nombre_completo: paciente.name,
          email: paciente.email || 'sin-email@example.com',
          telefono: paciente.phone
        },
        lineas: formData.lineas.map(linea => {
          const subtotal = linea.cantidad * linea.precio_unitario;
          const descuento_importe = subtotal * (linea.descuento / 100);
          const base_imponible = subtotal - descuento_importe;
          const iva_porcentaje = parseInt(linea.tipo_iva) / 100;
          const cuota_iva = base_imponible * iva_porcentaje;
          const total_linea = base_imponible + cuota_iva;

          return {
            ...linea,
            base_imponible: Math.round(base_imponible * 100) / 100,
            cuota_iva: Math.round(cuota_iva * 100) / 100,
            total_linea: Math.round(total_linea * 100) / 100
          };
        }),
        subtotal: formData.lineas.reduce((sum, linea) => {
          const subtotal = linea.cantidad * linea.precio_unitario;
          const descuento_importe = subtotal * (linea.descuento / 100);
          return sum + (subtotal - descuento_importe);
        }, 0),
        total_iva: formData.lineas.reduce((sum, linea) => {
          const subtotal = linea.cantidad * linea.precio_unitario;
          const descuento_importe = subtotal * (linea.descuento / 100);
          const base = subtotal - descuento_importe;
          const iva = base * (parseInt(linea.tipo_iva) / 100);
          return sum + iva;
        }, 0),
        total_factura: formData.lineas.reduce((sum, linea) => {
          const subtotal = linea.cantidad * linea.precio_unitario;
          const descuento_importe = subtotal * (linea.descuento / 100);
          const base = subtotal - descuento_importe;
          const iva = base * (parseInt(linea.tipo_iva) / 100);
          return sum + base + iva;
        }, 0),
        tipo_factura: 'F1',
        estado: 'borrador',
        forma_pago: formData.forma_pago,
        notas: formData.notas
      };

      await facturasAPI.create(facturaData);
      onSuccess();
    } catch (error) {
      console.error('Error creating factura:', error);
      alert('Error al crear la factura');
    }
  };

  const addLinea = () => {
    setFormData({
      ...formData,
      lineas: [...formData.lineas, { concepto: '', cantidad: 1, precio_unitario: 0, tipo_iva: '21', descuento: 0 }]
    });
  };

  const removeLinea = (index) => {
    const newLineas = formData.lineas.filter((_, i) => i !== index);
    setFormData({ ...formData, lineas: newLineas });
  };

  const updateLinea = (index, field, value) => {
    const newLineas = [...formData.lineas];
    newLineas[index][field] = value;
    setFormData({ ...formData, lineas: newLineas });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-neutral-900">Nueva Factura</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Seleccion de paciente */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Paciente
            </label>
            <select
              required
              value={formData.paciente_id}
              onChange={(e) => setFormData({ ...formData, paciente_id: e.target.value })}
              className="input-base w-full"
            >
              <option value="">Seleccionar paciente...</option>
              {pacientes.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} - {p.phone}
                </option>
              ))}
            </select>
          </div>

          {/* Lineas de factura */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-neutral-700">
                Tratamientos / Servicios
              </label>
              <button
                type="button"
                onClick={addLinea}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Agregar linea
              </button>
            </div>
            
            <div className="space-y-3">
              {formData.lineas.map((linea, index) => (
                <div key={index} className="p-4 border border-neutral-200 rounded-lg space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        placeholder="Concepto / Descripcion"
                        required
                        value={linea.concepto}
                        onChange={(e) => updateLinea(index, 'concepto', e.target.value)}
                        className="input-base w-full"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Cantidad"
                        required
                        min="0"
                        step="0.01"
                        value={linea.cantidad}
                        onChange={(e) => updateLinea(index, 'cantidad', parseFloat(e.target.value))}
                        className="input-base w-full"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Precio unitario (€)"
                        required
                        min="0"
                        step="0.01"
                        value={linea.precio_unitario}
                        onChange={(e) => updateLinea(index, 'precio_unitario', parseFloat(e.target.value))}
                        className="input-base w-full"
                      />
                    </div>
                    <div>
                      <select
                        value={linea.tipo_iva}
                        onChange={(e) => updateLinea(index, 'tipo_iva', e.target.value)}
                        className="input-base w-full"
                      >
                        <option value="21">IVA 21%</option>
                        <option value="10">IVA 10%</option>
                        <option value="4">IVA 4%</option>
                        <option value="0">Sin IVA</option>
                        <option value="exento">Exento</option>
                      </select>
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Descuento (%)"
                        min="0"
                        max="100"
                        step="0.01"
                        value={linea.descuento}
                        onChange={(e) => updateLinea(index, 'descuento', parseFloat(e.target.value))}
                        className="input-base w-full"
                      />
                    </div>
                  </div>
                  {formData.lineas.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLinea(index)}
                      className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                    >
                      <XCircle className="w-4 h-4" />
                      Eliminar linea
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Forma de pago */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Forma de Pago
            </label>
            <select
              value={formData.forma_pago}
              onChange={(e) => setFormData({ ...formData, forma_pago: e.target.value })}
              className="input-base w-full"
            >
              <option value="transferencia">Transferencia Bancaria</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="bizum">Bizum</option>
              <option value="efectivo">Efectivo</option>
            </select>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Notas (Opcional)
            </label>
            <textarea
              value={formData.notas}
              onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
              rows={3}
              className="input-base w-full"
              placeholder="Notas adicionales..."
            />
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Crear Factura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal Detalles Factura
function FacturaDetailsModal({ factura, onClose, onUpdate }) {
  const [showQR, setShowQR] = useState(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handleEnviarHacienda = async () => {
    try {
      await facturasAPI.enviarHacienda(factura._id);
      alert('Factura enviada a Hacienda correctamente');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error al enviar a Hacienda:', error);
      alert('Error al enviar a Hacienda');
    }
  };

  const handleMarcarPagada = async () => {
    try {
      await facturasAPI.procesarPago(factura._id, factura.forma_pago);
      alert('Factura marcada como pagada');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error al marcar como pagada:', error);
      alert('Error al procesar pago');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              Factura {factura.numero}
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              {factura.receptor.nombre_completo}
            </p>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Informacion general */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-neutral-600">Fecha Emision</p>
              <p className="font-medium text-neutral-900">{formatDate(factura.fecha_emision)}</p>
            </div>
            <div>
              <p className="text-sm text-neutral-600">Fecha Vencimiento</p>
              <p className="font-medium text-neutral-900">{formatDate(factura.fecha_vencimiento)}</p>
            </div>
            <div>
              <p className="text-sm text-neutral-600">Serie</p>
              <p className="font-medium text-neutral-900">{factura.serie}</p>
            </div>
            <div>
              <p className="text-sm text-neutral-600">Estado</p>
              <div className="mt-1">
                {factura.estado === 'borrador' && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    Borrador
                  </span>
                )}
                {factura.estado === 'emitida' && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                    Emitida
                  </span>
                )}
                {factura.estado === 'pagada' && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Pagada
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Lineas de factura */}
          <div>
            <h3 className="text-sm font-semibold text-neutral-700 mb-3">
              Tratamientos / Servicios
            </h3>
            <div className="border border-neutral-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-neutral-100">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-neutral-700">Concepto</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-neutral-700">Cant.</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-neutral-700">Precio</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-neutral-700">IVA</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-neutral-700">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {factura.lineas.map((linea, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 text-sm text-neutral-900">{linea.concepto}</td>
                      <td className="px-3 py-2 text-sm text-neutral-700 text-right">{linea.cantidad}</td>
                      <td className="px-3 py-2 text-sm text-neutral-700 text-right">
                        {formatCurrency(linea.precio_unitario)}
                      </td>
                      <td className="px-3 py-2 text-sm text-neutral-700 text-right">{linea.tipo_iva}%</td>
                      <td className="px-3 py-2 text-sm font-medium text-neutral-900 text-right">
                        {formatCurrency(linea.total_linea)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totales */}
          <div className="border-t border-neutral-200 pt-4">
            <div className="space-y-2 max-w-xs ml-auto">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-medium text-neutral-900">{formatCurrency(factura.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">IVA</span>
                <span className="font-medium text-neutral-900">{formatCurrency(factura.total_iva)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-neutral-200 pt-2">
                <span className="text-neutral-900">Total</span>
                <span className="text-primary-600">{formatCurrency(factura.total_factura)}</span>
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-neutral-200">
            {factura.estado === 'borrador' && (
              <button
                onClick={handleEnviarHacienda}
                className="btn-primary flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Emitir y Enviar a Hacienda
              </button>
            )}
            
            {factura.estado === 'emitida' && (
              <button
                onClick={handleMarcarPagada}
                className="btn-primary flex items-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Marcar como Pagada
              </button>
            )}
            
            <button
              onClick={() => setShowQR(!showQR)}
              className="btn-secondary flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              {showQR ? 'Ocultar' : 'Ver'} QR VERIFACTU
            </button>
          </div>

          {/* QR Code */}
          {showQR && factura.qr_data && (
            <div className="p-4 bg-neutral-50 rounded-lg">
              <p className="text-sm text-neutral-600 mb-2">Datos QR VERIFACTU:</p>
              <pre className="text-xs bg-white p-3 rounded border border-neutral-200 overflow-x-auto">
                {factura.qr_data}
              </pre>
              <p className="text-xs text-neutral-500 mt-2">
                Hash: {factura.verificacion_hash}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
