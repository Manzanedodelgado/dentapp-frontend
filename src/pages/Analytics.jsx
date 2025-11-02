import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts';
import {
  BarChart3, TrendingUp, Users, DollarSign, Target,
  AlertTriangle, Download, Calendar, Filter, RefreshCw,
  ArrowUp, ArrowDown, Activity, Award, FileText, Bell
} from 'lucide-react';
import { analyticsAPI } from '../services/api';

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    inicio: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    fin: new Date().toISOString().split('T')[0]
  });

  // Estados para datos
  const [overviewData, setOverviewData] = useState(null);
  const [segmentosData, setSegmentosData] = useState([]);
  const [conversionData, setConversionData] = useState(null);
  const [roiData, setRoiData] = useState({ tratamientos: [], dentistas: [] });
  const [prediccionesData, setPrediccionesData] = useState([]);
  const [alertasData, setAlertasData] = useState([]);
  const [metricsRealTime, setMetricsRealTime] = useState(null);

  // Colores para gráficos
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    loadOverviewData();
    loadRealtimeMetrics();
    const interval = setInterval(loadRealtimeMetrics, 30000); // Actualizar cada 30s
    return () => clearInterval(interval);
  }, [dateRange]);

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      const data = await analyticsAPI.getOverview(dateRange.inicio, dateRange.fin);
      setOverviewData(data);
    } catch (error) {
      console.error('Error cargando overview:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRealtimeMetrics = async () => {
    try {
      const data = await analyticsAPI.getRealtimeMetrics();
      setMetricsRealTime(data.metricas);
    } catch (error) {
      console.error('Error cargando métricas tiempo real:', error);
    }
  };

  const loadSegmentos = async () => {
    setLoading(true);
    try {
      const data = await analyticsAPI.getPatientSegments();
      setSegmentosData(data.segmentos);
    } catch (error) {
      console.error('Error cargando segmentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadConversiones = async () => {
    setLoading(true);
    try {
      const [funnel, byTreatment] = await Promise.all([
        analyticsAPI.getConversionFunnel(dateRange.inicio, dateRange.fin),
        analyticsAPI.getConversionByTreatment(dateRange.inicio, dateRange.fin)
      ]);
      setConversionData({ funnel, byTreatment: byTreatment.conversiones_por_tratamiento });
    } catch (error) {
      console.error('Error cargando conversiones:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadROI = async () => {
    setLoading(true);
    try {
      const [tratamientos, dentistas] = await Promise.all([
        analyticsAPI.getTreatmentROI(dateRange.inicio, dateRange.fin),
        analyticsAPI.getDentistPerformance(dateRange.inicio, dateRange.fin)
      ]);
      setRoiData({
        tratamientos: tratamientos.roi_tratamientos,
        dentistas: dentistas.rendimiento_dentistas
      });
    } catch (error) {
      console.error('Error cargando ROI:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPredicciones = async () => {
    setLoading(true);
    try {
      const [predicciones, alertas] = await Promise.all([
        analyticsAPI.getDemandPredictions(3),
        analyticsAPI.getPredictiveAlerts()
      ]);
      setPrediccionesData(predicciones.predicciones);
      setAlertasData(alertas.alertas);
    } catch (error) {
      console.error('Error cargando predicciones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'conversiones' && !conversionData) loadConversiones();
    if (activeTab === 'pacientes' && segmentosData.length === 0) loadSegmentos();
    if (activeTab === 'roi' && roiData.tratamientos.length === 0) loadROI();
    if (activeTab === 'predicciones' && prediccionesData.length === 0) loadPredicciones();
  }, [activeTab]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  };

  const formatPercent = (value) => {
    return `${value.toFixed(2)}%`;
  };

  // ==================== TAB 1: OVERVIEW ====================
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Métricas Tiempo Real */}
      {metricsRealTime && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-blue-900 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Métricas en Tiempo Real
            </h3>
            <span className="text-sm text-blue-600">Actualizado ahora</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-3">
              <p className="text-sm text-gray-600">Citas Hoy</p>
              <p className="text-2xl font-bold text-blue-600">{metricsRealTime.citas_hoy}</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="text-sm text-gray-600">Ingresos Hoy</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(metricsRealTime.ingresos_hoy)}</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="text-sm text-gray-600">Nuevos Pacientes (Semana)</p>
              <p className="text-2xl font-bold text-purple-600">{metricsRealTime.nuevos_pacientes_semana}</p>
            </div>
          </div>
        </div>
      )}

      {/* KPIs Principales */}
      {overviewData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              icon={<Users className="w-6 h-6" />}
              title="Total Pacientes"
              value={overviewData.kpis.total_pacientes}
              color="blue"
            />
            <MetricCard
              icon={<FileText className="w-6 h-6" />}
              title="Facturas Emitidas"
              value={overviewData.kpis.facturas_emitidas}
              color="green"
            />
            <MetricCard
              icon={<DollarSign className="w-6 h-6" />}
              title="Ingresos Totales"
              value={formatCurrency(overviewData.kpis.ingresos_total)}
              color="purple"
            />
            <MetricCard
              icon={<Target className="w-6 h-6" />}
              title="Tasa Conversión"
              value={formatPercent(overviewData.kpis.tasa_conversion)}
              color="orange"
            />
          </div>

          {/* Gráfico Tendencia Mensual */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Tendencia de Ingresos</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={overviewData.tendencia_mensual}>
                <defs>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="ingresos" stroke="#3b82f6" fillOpacity={1} fill="url(#colorIngresos)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Top Tratamientos */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Top Tratamientos por Ingresos</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={overviewData.top_tratamientos}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tratamiento" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="ingresos" fill="#10b981" name="Ingresos" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );

  // ==================== TAB 2: CONVERSIONES ====================
  const ConversionesTab = () => (
    <div className="space-y-6">
      {conversionData && (
        <>
          {/* Funnel de Conversión */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Embudo de Conversión</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="bg-blue-100 rounded-lg p-6">
                  <p className="text-3xl font-bold text-blue-600">{conversionData.funnel.total_consultas}</p>
                  <p className="text-sm text-gray-600 mt-2">Consultas</p>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-green-100 rounded-lg p-6">
                  <p className="text-3xl font-bold text-green-600">{conversionData.funnel.total_presupuestos}</p>
                  <p className="text-sm text-gray-600 mt-2">Presupuestos</p>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 rounded-lg p-6">
                  <p className="text-3xl font-bold text-purple-600">{conversionData.funnel.total_tratamientos}</p>
                  <p className="text-sm text-gray-600 mt-2">Tratamientos</p>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-orange-100 rounded-lg p-6">
                  <p className="text-3xl font-bold text-orange-600">{formatPercent(conversionData.funnel.tasa_global)}</p>
                  <p className="text-sm text-gray-600 mt-2">Tasa Global</p>
                </div>
              </div>
            </div>
          </div>

          {/* Conversión por Tratamiento */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Conversión por Tipo de Tratamiento</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tratamiento</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Consultas</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Conversiones</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Tasa</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Ingresos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {conversionData.byTreatment.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">{item.tratamiento}</td>
                      <td className="px-4 py-3 text-sm text-center">{item.consultas}</td>
                      <td className="px-4 py-3 text-sm text-center">{item.conversiones}</td>
                      <td className="px-4 py-3 text-sm text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          item.tasa_conversion >= 50 ? 'bg-green-100 text-green-800' :
                          item.tasa_conversion >= 30 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {formatPercent(item.tasa_conversion)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(item.ingresos_generados)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Gráfico de Barras */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Comparativa de Tasas de Conversión</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={conversionData.byTreatment.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tratamiento" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip formatter={(value) => formatPercent(value)} />
                <Bar dataKey="tasa_conversion" fill="#3b82f6" name="Tasa de Conversión (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );

  // ==================== TAB 3: ROI DETALLADO ====================
  const ROITab = () => (
    <div className="space-y-6">
      {/* ROI por Tratamientos */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">ROI por Tratamiento</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tratamiento</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Ingresos</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Costos</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Beneficio</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">ROI %</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Margen %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {roiData.tratamientos.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{item.tratamiento}</td>
                  <td className="px-4 py-3 text-sm text-right">{formatCurrency(item.ingresos_totales)}</td>
                  <td className="px-4 py-3 text-sm text-right text-red-600">{formatCurrency(item.costos_totales)}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-green-600">{formatCurrency(item.beneficio_neto)}</td>
                  <td className="px-4 py-3 text-sm text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      item.roi_porcentaje >= 100 ? 'bg-green-100 text-green-800' :
                      item.roi_porcentaje >= 50 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {formatPercent(item.roi_porcentaje)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-center">{formatPercent(item.margen_beneficio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gráfico ROI Tratamientos */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Comparativa ROI por Tratamiento</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={roiData.tratamientos.slice(0, 10)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="tratamiento" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip formatter={(value) => formatPercent(value)} />
            <Legend />
            <Bar dataKey="roi_porcentaje" fill="#10b981" name="ROI %" />
            <Bar dataKey="margen_beneficio" fill="#3b82f6" name="Margen %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Rendimiento por Dentista */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-500" />
          Rendimiento por Dentista
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roiData.dentistas.map((dentista, idx) => (
            <div key={idx} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-800">{dentista.dentista}</h4>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  dentista.roi_porcentaje >= 100 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  ROI: {formatPercent(dentista.roi_porcentaje)}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tratamientos:</span>
                  <span className="font-medium">{dentista.num_tratamientos}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ingresos:</span>
                  <span className="font-medium text-green-600">{formatCurrency(dentista.ingresos_totales)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Beneficio:</span>
                  <span className="font-medium">{formatCurrency(dentista.beneficio_neto)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ==================== TAB 4: ANÁLISIS PACIENTES ====================
  const PacientesTab = () => (
    <div className="space-y-6">
      {/* Segmentación */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Segmentación de Pacientes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Por Valor */}
          <div>
            <h4 className="font-medium mb-3 text-gray-700">Por Valor</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={segmentosData.filter(s => ['Alto Valor', 'Valor Medio', 'Bajo Valor'].includes(s.categoria))}
                  dataKey="count"
                  nameKey="categoria"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {segmentosData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Por Frecuencia */}
          <div>
            <h4 className="font-medium mb-3 text-gray-700">Por Frecuencia</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={segmentosData.filter(s => ['Frecuente', 'Ocasional', 'Raro'].includes(s.categoria))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabla de Segmentos */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Detalle de Segmentos</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Categoría</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Pacientes</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">LTV Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {segmentosData.map((segment, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{segment.categoria}</td>
                  <td className="px-4 py-3 text-sm text-center">{segment.count}</td>
                  <td className="px-4 py-3 text-sm text-right">{formatCurrency(segment.ltv_promedio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ==================== TAB 5: PREDICCIONES ====================
  const PrediccionesTab = () => (
    <div className="space-y-6">
      {/* Alertas */}
      {alertasData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-500" />
            Alertas Predictivas
          </h3>
          <div className="space-y-3">
            {alertasData.map((alerta, idx) => (
              <div key={idx} className={`border-l-4 p-4 rounded ${
                alerta.severidad === 'alta' ? 'border-red-500 bg-red-50' :
                alerta.severidad === 'media' ? 'border-yellow-500 bg-yellow-50' :
                'border-blue-500 bg-blue-50'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                    alerta.severidad === 'alta' ? 'text-red-500' :
                    alerta.severidad === 'media' ? 'text-yellow-500' :
                    'text-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{alerta.mensaje}</p>
                    {alerta.detalles && (
                      <div className="mt-2 text-sm text-gray-600">
                        {Array.isArray(alerta.detalles) ? (
                          <ul className="list-disc list-inside">
                            {alerta.detalles.map((detalle, i) => (
                              <li key={i}>{detalle.nombre} - Riesgo: {detalle.riesgo}%</li>
                            ))}
                          </ul>
                        ) : (
                          <pre className="text-xs">{JSON.stringify(alerta.detalles, null, 2)}</pre>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Predicción de Demanda */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Predicción de Demanda (Próximos Meses)</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={prediccionesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="prediccion_demanda" stroke="#3b82f6" strokeWidth={2} name="Demanda Predicha" />
            <Line yAxisId="right" type="monotone" dataKey="tendencia" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Tendencia" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // ==================== TAB 6: REPORTES ====================
  const ReportesTab = () => {
    const [reportType, setReportType] = useState('general');
    const [generating, setGenerating] = useState(false);

    const handleGenerateReport = async () => {
      setGenerating(true);
      try {
        const reporte = await analyticsAPI.generateReport(
          reportType,
          dateRange.inicio,
          dateRange.fin,
          'json'
        );
        
        // Descargar como JSON
        const blob = new Blob([JSON.stringify(reporte, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_${reportType}_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generando reporte:', error);
        alert('Error al generar el reporte');
      } finally {
        setGenerating(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Generar Reporte Personalizado</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Reporte</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="general">General</option>
                <option value="pacientes">Análisis de Pacientes</option>
                <option value="roi">ROI Detallado</option>
                <option value="conversiones">Conversiones</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Formato</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="json">JSON</option>
                <option value="pdf" disabled>PDF (Próximamente)</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={handleGenerateReport}
                disabled={generating}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Generar Reporte
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Tipos de Reporte Disponibles:</h4>
            <ul className="space-y-1 text-sm text-blue-800">
              <li>• <strong>General:</strong> Overview completo con KPIs y tendencias</li>
              <li>• <strong>Pacientes:</strong> Segmentación y ranking por LTV</li>
              <li>• <strong>ROI:</strong> Análisis detallado de rentabilidad por tratamiento y dentista</li>
              <li>• <strong>Conversiones:</strong> Funnel y tasas de conversión</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Reportes Programados</h3>
          <p className="text-gray-600 text-center py-8">
            Sistema de reportes automáticos programados disponible tras el despliegue.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-blue-600" />
                Analytics Avanzado
              </h1>
              <p className="text-gray-600 mt-1">Panel de análisis empresarial y predicciones</p>
            </div>
            <button
              onClick={loadOverviewData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>

          {/* Filtros de Fecha */}
          <div className="flex items-center gap-4 bg-white rounded-lg shadow p-4">
            <Calendar className="w-5 h-5 text-gray-500" />
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateRange.inicio}
                onChange={(e) => setDateRange({ ...dateRange, inicio: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="text-gray-500">—</span>
              <input
                type="date"
                value={dateRange.fin}
                onChange={(e) => setDateRange({ ...dateRange, fin: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <button
              onClick={loadOverviewData}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Aplicar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: Activity },
                { id: 'conversiones', label: 'Conversiones', icon: Target },
                { id: 'roi', label: 'ROI Detallado', icon: DollarSign },
                { id: 'pacientes', label: 'Análisis Pacientes', icon: Users },
                { id: 'predicciones', label: 'Predicciones', icon: TrendingUp },
                { id: 'reportes', label: 'Reportes', icon: FileText }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Contenido del Tab Activo */}
        <div className="min-h-[500px]">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && <OverviewTab />}
              {activeTab === 'conversiones' && <ConversionesTab />}
              {activeTab === 'roi' && <ROITab />}
              {activeTab === 'pacientes' && <PacientesTab />}
              {activeTab === 'predicciones' && <PrediccionesTab />}
              {activeTab === 'reportes' && <ReportesTab />}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Componente Auxiliar: Tarjeta de Métrica
const MetricCard = ({ icon, title, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600'
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
