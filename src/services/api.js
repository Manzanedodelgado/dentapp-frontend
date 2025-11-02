import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Patients
export const patientsAPI = {
  list: (params) => api.get('/patients', { params }),
  get: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  history: (id) => api.get(`/patients/${id}/history`),
};

// Appointments
export const appointmentsAPI = {
  list: (params) => api.get('/appointments', { params }),
  get: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
  stats: () => api.get('/appointments/stats'),
};

// Conversations
export const conversationsAPI = {
  list: (params) => api.get('/conversations', { params }),
  get: (id) => api.get(`/conversations/${id}`),
  create: (data) => api.post('/conversations', data),
  updateStatus: (id, status) => api.put(`/conversations/${id}/status`, null, { params: { status } }),
  messages: (id, params) => api.get(`/conversations/${id}/messages`, { params }),
  sendMessage: (id, data) => api.post(`/conversations/${id}/messages`, data),
};

// WhatsApp
export const whatsappAPI = {
  status: () => api.get('/whatsapp/status'),
  qr: () => api.get('/whatsapp/qr'),
  sendMessage: (data) => api.post('/whatsapp/send-message', data),
};

// Templates
export const templatesAPI = {
  listMessages: (params) => api.get('/templates/messages', { params }),
  getMessage: (id) => api.get(`/templates/messages/${id}`),
  createMessage: (data) => api.post('/templates/messages', data),
  updateMessage: (id, data) => api.put(`/templates/messages/${id}`, data),
  deleteMessage: (id) => api.delete(`/templates/messages/${id}`),
  listConsents: (params) => api.get('/templates/consents', { params }),
  createConsent: (data) => api.post('/templates/consents', data),
};

// AI
export const aiAPI = {
  knowledge: () => api.get('/ai/knowledge'),
  classify: (message) => api.post('/ai/classify', { message }),
  respond: (data) => api.post('/ai/respond', data),
  config: () => api.get('/ai/config'),
  updateConfig: (data) => api.put('/ai/config', data),
};

// Facturas
export const facturasAPI = {
  list: (params) => api.get('/facturas', { params }),
  get: (id) => api.get(`/facturas/${id}`),
  create: (data) => api.post('/facturas', data),
  update: (id, data) => api.put(`/facturas/${id}`, data),
  anular: (id) => api.delete(`/facturas/${id}`),
  getQR: (id) => api.get(`/facturas/${id}/qr`),
  enviarHacienda: (id) => api.post(`/facturas/${id}/enviar`),
  dashboard: () => api.get('/facturas/dashboard/financiero'),
  procesarPago: (id, metodoPago) => api.post(`/facturas/${id}/pago`, null, { params: { metodo_pago: metodoPago } }),
  autogenerar: (data) => api.post('/facturas/autogenerar', data),
};

// Analytics
export const analyticsAPI = {
  getOverview: (fechaInicio, fechaFin) => api.get('/analytics/overview', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getRealtimeMetrics: () => api.get('/analytics/metricas/tiempo-real').then(res => res.data),
  getPatientSegments: () => api.get('/analytics/pacientes/segmentos').then(res => res.data),
  getPatientAnalytics: (pacienteId) => api.get(`/analytics/pacientes/${pacienteId}/analytics`).then(res => res.data),
  getLTVRanking: (limit = 20) => api.get('/analytics/pacientes/ltv/ranking', { params: { limit } }).then(res => res.data),
  getConversionFunnel: (fechaInicio, fechaFin) => api.get('/analytics/conversiones/funnel', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getConversionByTreatment: (fechaInicio, fechaFin) => api.get('/analytics/conversiones/por-tratamiento', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getTreatmentROI: (fechaInicio, fechaFin) => api.get('/analytics/roi/tratamientos', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getDentistPerformance: (fechaInicio, fechaFin) => api.get('/analytics/roi/dentistas', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getROIComparative: (fechaInicio, fechaFin) => api.get('/analytics/roi/comparativa', { params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin } }).then(res => res.data),
  getDemandPredictions: (mesesFuturo = 3) => api.get('/analytics/predicciones/demanda', { params: { meses_futuro: mesesFuturo } }).then(res => res.data),
  getTrendAnalysis: () => api.get('/analytics/predicciones/tendencias').then(res => res.data),
  getPredictiveAlerts: () => api.get('/analytics/predicciones/alertas').then(res => res.data),
  generateReport: (tipo, fechaInicio, fechaFin, formato = 'json') => api.post('/analytics/reportes/generar', null, { params: { tipo, fecha_inicio: fechaInicio, fecha_fin: fechaFin, formato } }).then(res => res.data),
  getScheduledReports: () => api.get('/analytics/reportes/programados').then(res => res.data),
};

// Communication
export const communicationAPI = {
  // Templates
  listTemplates: (params) => api.get('/communication/templates', { params }),
  getTemplate: (id) => api.get(`/communication/templates/${id}`),
  createTemplate: (data) => api.post('/communication/templates', data),
  updateTemplate: (id, data) => api.put(`/communication/templates/${id}`, data),
  deleteTemplate: (id) => api.delete(`/communication/templates/${id}`),
  previewTemplate: (id, data) => api.post(`/communication/templates/${id}/preview`, data),
  
  // Campaigns
  listCampaigns: (params) => api.get('/communication/campaigns', { params }),
  getCampaign: (id) => api.get(`/communication/campaigns/${id}`),
  createCampaign: (data) => api.post('/communication/campaigns', data),
  updateCampaign: (id, data) => api.put(`/communication/campaigns/${id}`, data),
  deleteCampaign: (id) => api.delete(`/communication/campaigns/${id}`),
  sendCampaign: (id) => api.post(`/communication/campaigns/${id}/send`),
  cancelCampaign: (id) => api.post(`/communication/campaigns/${id}/cancel`),
  
  // Preferences
  getPatientPreferences: (patientId) => api.get(`/communication/preferences/${patientId}`),
  updatePatientPreferences: (patientId, data) => api.put(`/communication/preferences/${patientId}`, data),
  bulkUpdatePreferences: (updates) => api.post('/communication/preferences/bulk-update', updates),
  
  // Analytics
  getAnalyticsOverview: (params) => api.get('/communication/analytics/overview', { params }),
  getChannelAnalytics: (params) => api.get('/communication/analytics/channels', { params }),
  getTemplatePerformance: (params) => api.get('/communication/analytics/templates', { params }),
  getCommunicationTrends: (params) => api.get('/communication/analytics/trends', { params }),
  getOverallPerformance: () => api.get('/communication/analytics/performance'),
  
  // Config
  getSmtpConfig: () => api.get('/communication/config/smtp'),
  updateSmtpConfig: (data) => api.put('/communication/config/smtp', data),
  getSmsConfig: () => api.get('/communication/config/sms'),
  updateSmsConfig: (data) => api.put('/communication/config/sms', data),
  getWhatsappConfig: () => api.get('/communication/config/whatsapp'),
  getAutomationStatus: () => api.get('/communication/config/automation-status'),
  toggleAutomation: (enable) => api.post(`/communication/config/toggle-automation?enable=${enable}`),
  testEmail: (testTo) => api.post(`/communication/config/test-email?test_to=${testTo}`),
  testSms: (testTo) => api.post(`/communication/config/test-sms?test_to=${testTo}`),
};

export default api;
