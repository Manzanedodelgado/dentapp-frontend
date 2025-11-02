/**
 * Módulo de Comunicación Automatizada
 * Sistema multicanal: Email, SMS, WhatsApp
 * Rubio Garcia Dentapp
 */

import React, { useState, useEffect } from 'react';
import { 
  EnvelopeIcon, 
  ChatBubbleBottomCenterTextIcon, 
  BellIcon,
  Cog6ToothIcon,
  PlusIcon,
  PlayIcon,
  PauseIcon,
  DocumentTextIcon,
  ChartBarIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import api from '../services/api';

const Communication = () => {
  const [activeTab, setActiveTab] = useState('reminders');
  const [loading, setLoading] = useState(false);
  
  // Estados para Templates
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  
  // Estados para Campañas
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  
  // Estados para Analytics
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsDateRange, setAnalyticsDateRange] = useState('30');
  
  // Estados para Configuración
  const [smtpConfig, setSmtpConfig] = useState(null);
  const [smsConfig, setSmsConfig] = useState(null);
  const [automationStatus, setAutomationStatus] = useState(null);
  
  // Cargar datos iniciales
  useEffect(() => {
    loadInitialData();
  }, [activeTab]);
  
  const loadInitialData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'reminders':
          await loadTemplates();
          break;
        case 'campaigns':
          await loadCampaigns();
          break;
        case 'analytics':
          await loadAnalytics();
          break;
        case 'settings':
          await loadSettings();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // ==================== TEMPLATES ====================
  
  const loadTemplates = async () => {
    try {
      const response = await api.get('/communication/templates');
      setTemplates(response.data.templates || []);
    } catch (error) {
      console.error('Error cargando templates:', error);
    }
  };
  
  const createTemplate = async (templateData) => {
    try {
      await api.post('/communication/templates', templateData);
      await loadTemplates();
      setShowTemplateModal(false);
    } catch (error) {
      console.error('Error creando template:', error);
      alert('Error creando template');
    }
  };
  
  const updateTemplate = async (templateId, templateData) => {
    try {
      await api.put(`/communication/templates/${templateId}`, templateData);
      await loadTemplates();
      setShowTemplateModal(false);
      setSelectedTemplate(null);
    } catch (error) {
      console.error('Error actualizando template:', error);
      alert('Error actualizando template');
    }
  };
  
  const deleteTemplate = async (templateId) => {
    if (!window.confirm('¿Eliminar este template?')) return;
    
    try {
      await api.delete(`/communication/templates/${templateId}`);
      await loadTemplates();
    } catch (error) {
      console.error('Error eliminando template:', error);
      alert('Error eliminando template');
    }
  };
  
  const previewTemplate = async (templateId, testData) => {
    try {
      const response = await api.post(`/communication/templates/${templateId}/preview`, testData);
      // Mostrar preview en modal
      alert('Preview generado exitosamente');
    } catch (error) {
      console.error('Error previsualizando template:', error);
    }
  };
  
  // ==================== CAMPAÑAS ====================
  
  const loadCampaigns = async () => {
    try {
      const response = await api.get('/communication/campaigns');
      setCampaigns(response.data.campaigns || []);
    } catch (error) {
      console.error('Error cargando campañas:', error);
    }
  };
  
  const createCampaign = async (campaignData) => {
    try {
      await api.post('/communication/campaigns', campaignData);
      await loadCampaigns();
      setShowCampaignModal(false);
    } catch (error) {
      console.error('Error creando campaña:', error);
      alert('Error creando campaña');
    }
  };
  
  const sendCampaign = async (campaignId) => {
    if (!window.confirm('¿Enviar esta campaña?')) return;
    
    try {
      await api.post(`/communication/campaigns/${campaignId}/send`);
      await loadCampaigns();
      alert('Campaña enviada exitosamente');
    } catch (error) {
      console.error('Error enviando campaña:', error);
      alert('Error enviando campaña');
    }
  };
  
  const cancelCampaign = async (campaignId) => {
    if (!window.confirm('¿Cancelar esta campaña?')) return;
    
    try {
      await api.post(`/communication/campaigns/${campaignId}/cancel`);
      await loadCampaigns();
    } catch (error) {
      console.error('Error cancelando campaña:', error);
      alert('Error cancelando campaña');
    }
  };
  
  // ==================== ANALYTICS ====================
  
  const loadAnalytics = async () => {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(analyticsDateRange));
      
      const [overview, channels, templates, trends] = await Promise.all([
        api.get('/communication/analytics/overview', {
          params: {
            fecha_inicio: startDate.toISOString(),
            fecha_fin: endDate.toISOString()
          }
        }),
        api.get('/communication/analytics/channels', {
          params: {
            fecha_inicio: startDate.toISOString(),
            fecha_fin: endDate.toISOString()
          }
        }),
        api.get('/communication/analytics/templates', {
          params: {
            fecha_inicio: startDate.toISOString(),
            fecha_fin: endDate.toISOString()
          }
        }),
        api.get('/communication/analytics/trends', {
          params: {
            fecha_inicio: startDate.toISOString(),
            fecha_fin: endDate.toISOString()
          }
        })
      ]);
      
      setAnalyticsData({
        overview: overview.data,
        channels: channels.data,
        templates: templates.data,
        trends: trends.data
      });
    } catch (error) {
      console.error('Error cargando analytics:', error);
    }
  };
  
  // ==================== CONFIGURACIÓN ====================
  
  const loadSettings = async () => {
    try {
      const [smtp, sms, automation] = await Promise.all([
        api.get('/communication/config/smtp'),
        api.get('/communication/config/sms'),
        api.get('/communication/config/automation-status')
      ]);
      
      setSmtpConfig(smtp.data);
      setSmsConfig(sms.data);
      setAutomationStatus(automation.data);
    } catch (error) {
      console.error('Error cargando configuración:', error);
    }
  };
  
  const updateSmtpConfig = async (config) => {
    try {
      await api.put('/communication/config/smtp', config);
      await loadSettings();
      alert('Configuración SMTP actualizada');
    } catch (error) {
      console.error('Error actualizando SMTP:', error);
      alert('Error actualizando configuración SMTP');
    }
  };
  
  const updateSmsConfig = async (config) => {
    try {
      await api.put('/communication/config/sms', config);
      await loadSettings();
      alert('Configuración SMS actualizada');
    } catch (error) {
      console.error('Error actualizando SMS:', error);
      alert('Error actualizando configuración SMS');
    }
  };
  
  const toggleAutomation = async (enable) => {
    try {
      await api.post(`/communication/config/toggle-automation?enable=${enable}`);
      await loadSettings();
    } catch (error) {
      console.error('Error toggling automation:', error);
      alert('Error cambiando estado de automatización');
    }
  };
  
  const testEmailConnection = async (testEmail) => {
    try {
      const response = await api.post(`/communication/config/test-email?test_to=${testEmail}`);
      if (response.data.success) {
        alert('Email de prueba enviado exitosamente');
      } else {
        alert('Error: ' + response.data.error);
      }
    } catch (error) {
      console.error('Error probando email:', error);
      alert('Error probando conexión de email');
    }
  };
  
  const testSmsConnection = async (testPhone) => {
    try {
      const response = await api.post(`/communication/config/test-sms?test_to=${testPhone}`);
      if (response.data.success) {
        alert('SMS de prueba enviado exitosamente');
      } else {
        alert('Error: ' + response.data.error);
      }
    } catch (error) {
      console.error('Error probando SMS:', error);
      alert('Error probando conexión SMS');
    }
  };
  
  // ==================== RENDERIZADO ====================
  
  const tabs = [
    { id: 'reminders', name: 'Recordatorios', icon: BellIcon },
    { id: 'campaigns', name: 'Campañas', icon: EnvelopeIcon },
    { id: 'analytics', name: 'Analytics', icon: ChartBarIcon },
    { id: 'settings', name: 'Configuración', icon: Cog6ToothIcon }
  ];
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Sistema de Comunicación Automatizada
        </h1>
        <p className="text-gray-600">
          Gestión de comunicaciones multicanal con pacientes
        </p>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                  ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Icon className={`
                  -ml-0.5 mr-2 h-5 w-5
                  ${activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'}
                `} />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>
      
      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            {activeTab === 'reminders' && <RemindersTab 
              templates={templates}
              onCreateTemplate={() => setShowTemplateModal(true)}
              onEditTemplate={(template) => {
                setSelectedTemplate(template);
                setShowTemplateModal(true);
              }}
              onDeleteTemplate={deleteTemplate}
              onPreviewTemplate={previewTemplate}
            />}
            
            {activeTab === 'campaigns' && <CampaignsTab
              campaigns={campaigns}
              onCreateCampaign={() => setShowCampaignModal(true)}
              onSendCampaign={sendCampaign}
              onCancelCampaign={cancelCampaign}
            />}
            
            {activeTab === 'analytics' && <AnalyticsTab
              data={analyticsData}
              dateRange={analyticsDateRange}
              onDateRangeChange={setAnalyticsDateRange}
              onRefresh={loadAnalytics}
            />}
            
            {activeTab === 'settings' && <SettingsTab
              smtpConfig={smtpConfig}
              smsConfig={smsConfig}
              automationStatus={automationStatus}
              onUpdateSmtp={updateSmtpConfig}
              onUpdateSms={updateSmsConfig}
              onToggleAutomation={toggleAutomation}
              onTestEmail={testEmailConnection}
              onTestSms={testSmsConnection}
            />}
          </>
        )}
      </div>
    </div>
  );
};


// ==================== SUB-COMPONENTES ====================

const RemindersTab = ({ templates, onCreateTemplate, onEditTemplate, onDeleteTemplate, onPreviewTemplate }) => {
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  
  const filteredTemplates = templates.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    return true;
  });
  
  return (
    <div className="space-y-6">
      {/* Header con acciones */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-4">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="all">Todos los tipos</option>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
          
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="all">Todas las categorías</option>
            <option value="appointment_reminder">Recordatorios de cita</option>
            <option value="no_show_followup">Seguimiento de ausencias</option>
            <option value="treatment_reminder">Recordatorio de tratamiento</option>
            <option value="promotional">Promocional</option>
          </select>
        </div>
        
        <button
          onClick={onCreateTemplate}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Nuevo Template
        </button>
      </div>
      
      {/* Lista de templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No hay templates disponibles
          </div>
        ) : (
          filteredTemplates.map(template => (
            <TemplateCard
              key={template._id}
              template={template}
              onEdit={() => onEditTemplate(template)}
              onDelete={() => onDeleteTemplate(template._id)}
              onPreview={() => onPreviewTemplate(template._id, {})}
            />
          ))
        )}
      </div>
    </div>
  );
};


const TemplateCard = ({ template, onEdit, onDelete, onPreview }) => {
  const typeColors = {
    email: 'bg-blue-100 text-blue-800',
    sms: 'bg-green-100 text-green-800',
    whatsapp: 'bg-emerald-100 text-emerald-800'
  };
  
  const typeIcons = {
    email: EnvelopeIcon,
    sms: ChatBubbleBottomCenterTextIcon,
    whatsapp: ChatBubbleBottomCenterTextIcon
  };
  
  const Icon = typeIcons[template.type] || DocumentTextIcon;
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${typeColors[template.type] || 'bg-gray-100 text-gray-800'}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
            <p className="text-sm text-gray-500">{template.category}</p>
          </div>
        </div>
        
        {template.is_active ? (
          <CheckCircleIcon className="h-5 w-5 text-green-500" />
        ) : (
          <XCircleIcon className="h-5 w-5 text-gray-400" />
        )}
      </div>
      
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {template.description || 'Sin descripción'}
      </p>
      
      {template.subject && (
        <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
          <span className="font-medium">Asunto:</span> {template.subject}
        </div>
      )}
      
      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <button
            onClick={onPreview}
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded"
            title="Vista previa"
          >
            <EyeIcon className="h-5 w-5" />
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded"
            title="Editar"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded"
            title="Eliminar"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
        
        <span className={`px-2 py-1 rounded text-xs font-medium ${typeColors[template.type]}`}>
          {template.type.toUpperCase()}
        </span>
      </div>
    </div>
  );
};


const CampaignsTab = ({ campaigns, onCreateCampaign, onSendCampaign, onCancelCampaign }) => {
  const [filterStatus, setFilterStatus] = useState('all');
  
  const filteredCampaigns = campaigns.filter(c => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    return true;
  });
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="all">Todos los estados</option>
          <option value="draft">Borrador</option>
          <option value="scheduled">Programada</option>
          <option value="sending">Enviando</option>
          <option value="completed">Completada</option>
          <option value="cancelled">Cancelada</option>
        </select>
        
        <button
          onClick={onCreateCampaign}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Nueva Campaña
        </button>
      </div>
      
      {/* Lista de campañas */}
      <div className="space-y-4">
        {filteredCampaigns.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No hay campañas disponibles
          </div>
        ) : (
          filteredCampaigns.map(campaign => (
            <CampaignCard
              key={campaign._id}
              campaign={campaign}
              onSend={() => onSendCampaign(campaign._id)}
              onCancel={() => onCancelCampaign(campaign._id)}
            />
          ))
        )}
      </div>
    </div>
  );
};


const CampaignCard = ({ campaign, onSend, onCancel }) => {
  const statusColors = {
    draft: 'bg-gray-100 text-gray-800',
    scheduled: 'bg-yellow-100 text-yellow-800',
    sending: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  
  const statusLabels = {
    draft: 'Borrador',
    scheduled: 'Programada',
    sending: 'Enviando',
    completed: 'Completada',
    cancelled: 'Cancelada'
  };
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{campaign.name}</h3>
          <p className="text-sm text-gray-600">{campaign.description}</p>
        </div>
        
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[campaign.status]}`}>
          {statusLabels[campaign.status]}
        </span>
      </div>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 rounded">
          <div className="text-2xl font-bold text-gray-900">{campaign.total_recipients || 0}</div>
          <div className="text-xs text-gray-500">Destinatarios</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded">
          <div className="text-2xl font-bold text-green-600">{campaign.messages_sent || 0}</div>
          <div className="text-xs text-gray-500">Enviados</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded">
          <div className="text-2xl font-bold text-red-600">{campaign.messages_failed || 0}</div>
          <div className="text-xs text-gray-500">Fallidos</div>
        </div>
      </div>
      
      {campaign.status === 'draft' && (
        <div className="flex space-x-2">
          <button
            onClick={onSend}
            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlayIcon className="h-4 w-4 mr-2" />
            Enviar
          </button>
        </div>
      )}
      
      {(campaign.status === 'scheduled' || campaign.status === 'sending') && (
        <button
          onClick={onCancel}
          className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
        >
          <PauseIcon className="h-4 w-4 mr-2" />
          Cancelar
        </button>
      )}
    </div>
  );
};


const AnalyticsTab = ({ data, dateRange, onDateRangeChange, onRefresh }) => {
  if (!data) {
    return (
      <div className="text-center py-12">
        <button
          onClick={onRefresh}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          Cargar Analytics
        </button>
      </div>
    );
  }
  
  const { overview, channels, templates } = data;
  const globalMetrics = overview?.global_metrics || {};
  const channelMetrics = channels?.channel_metrics || {};
  
  return (
    <div className="space-y-6">
      {/* Header con selector de rango */}
      <div className="flex justify-between items-center">
        <select
          value={dateRange}
          onChange={(e) => {
            onDateRangeChange(e.target.value);
            setTimeout(onRefresh, 100);
          }}
          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="7">Últimos 7 días</option>
          <option value="30">Últimos 30 días</option>
          <option value="90">Últimos 90 días</option>
        </select>
        
        <button
          onClick={onRefresh}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          Actualizar
        </button>
      </div>
      
      {/* Métricas globales */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Métricas Globales</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <MetricCard
            title="Total Enviados"
            value={globalMetrics.total_sent || 0}
            color="blue"
          />
          <MetricCard
            title="Entregados"
            value={globalMetrics.total_delivered || 0}
            subtitle={`${globalMetrics.delivery_rate || 0}%`}
            color="green"
          />
          <MetricCard
            title="Abiertos"
            value={globalMetrics.total_opened || 0}
            subtitle={`${globalMetrics.open_rate || 0}%`}
            color="purple"
          />
          <MetricCard
            title="Clicks"
            value={globalMetrics.total_clicked || 0}
            subtitle={`${globalMetrics.click_rate || 0}%`}
            color="yellow"
          />
          <MetricCard
            title="Respuestas"
            value={globalMetrics.total_replied || 0}
            subtitle={`${globalMetrics.response_rate || 0}%`}
            color="indigo"
          />
        </div>
      </div>
      
      {/* Métricas por canal */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance por Canal</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(channelMetrics).map(([channel, metrics]) => (
            <ChannelMetricCard
              key={channel}
              channel={channel}
              metrics={metrics}
            />
          ))}
        </div>
      </div>
      
      {/* Top Templates */}
      {templates?.template_performance && templates.template_performance.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Templates</h3>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Template</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enviados</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Apertura</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clicks</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Respuestas</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {templates.template_performance.slice(0, 10).map((tpl, idx) => (
                  <tr key={idx}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {tpl.template_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {tpl.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tpl.sent}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tpl.open_rate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tpl.click_rate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tpl.response_rate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};


const MetricCard = ({ title, value, subtitle, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    purple: 'bg-purple-50 border-purple-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    indigo: 'bg-indigo-50 border-indigo-200'
  };
  
  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="text-sm text-gray-600 mb-1">{title}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {subtitle && <div className="text-sm text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );
};


const ChannelMetricCard = ({ channel, metrics }) => {
  const channelIcons = {
    email: EnvelopeIcon,
    sms: ChatBubbleBottomCenterTextIcon,
    whatsapp: ChatBubbleBottomCenterTextIcon
  };
  
  const Icon = channelIcons[channel] || DocumentTextIcon;
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-blue-100 rounded-lg mr-3">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
        <h4 className="text-lg font-semibold text-gray-900 capitalize">{channel}</h4>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Enviados:</span>
          <span className="font-semibold text-gray-900">{metrics.sent}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Entregados:</span>
          <span className="font-semibold text-gray-900">{metrics.delivered} ({metrics.delivery_rate}%)</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Abiertos:</span>
          <span className="font-semibold text-gray-900">{metrics.opened} ({metrics.open_rate}%)</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Fallidos:</span>
          <span className="font-semibold text-red-600">{metrics.failed}</span>
        </div>
      </div>
    </div>
  );
};


const SettingsTab = ({ 
  smtpConfig, 
  smsConfig, 
  automationStatus, 
  onUpdateSmtp, 
  onUpdateSms, 
  onToggleAutomation,
  onTestEmail,
  onTestSms
}) => {
  const [activeSection, setActiveSection] = useState('automation');
  
  return (
    <div className="space-y-6">
      {/* Secciones de configuración */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Automatización */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Automatización
          </h3>
          
          {automationStatus && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Estado</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  automationStatus.automation_enabled 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {automationStatus.automation_enabled ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Recordatorios Auto</span>
                <CheckCircleIcon className={`h-5 w-5 ${
                  automationStatus.auto_reminders ? 'text-green-500' : 'text-gray-400'
                }`} />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Seguimiento No-Show</span>
                <CheckCircleIcon className={`h-5 w-5 ${
                  automationStatus.no_show_followup ? 'text-green-500' : 'text-gray-400'
                }`} />
              </div>
              
              <button
                onClick={() => onToggleAutomation(!automationStatus.automation_enabled)}
                className={`w-full px-4 py-2 rounded-md text-sm font-medium ${
                  automationStatus.automation_enabled
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {automationStatus.automation_enabled ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          )}
        </div>
        
        {/* Configuración SMTP */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Email (SMTP)
          </h3>
          
          {smtpConfig && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Estado</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  smtpConfig.configured 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {smtpConfig.configured ? 'Configurado' : 'Sin configurar'}
                </span>
              </div>
              
              {smtpConfig.configured && (
                <>
                  <div className="text-sm">
                    <div className="text-gray-600">Servidor</div>
                    <div className="font-medium text-gray-900">{smtpConfig.server}:{smtpConfig.port}</div>
                  </div>
                  
                  <div className="text-sm">
                    <div className="text-gray-600">Usuario</div>
                    <div className="font-medium text-gray-900">{smtpConfig.username}</div>
                  </div>
                  
                  <button
                    onClick={() => {
                      const testEmail = prompt('Email de prueba:');
                      if (testEmail) onTestEmail(testEmail);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Probar Conexión
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        
        {/* Configuración SMS */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            SMS (Twilio)
          </h3>
          
          {smsConfig && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Estado</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  smsConfig.configured 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {smsConfig.configured ? 'Configurado' : 'Sin configurar'}
                </span>
              </div>
              
              {smsConfig.configured && (
                <>
                  <div className="text-sm">
                    <div className="text-gray-600">Account SID</div>
                    <div className="font-medium text-gray-900 truncate">{smsConfig.account_sid}</div>
                  </div>
                  
                  <div className="text-sm">
                    <div className="text-gray-600">Número</div>
                    <div className="font-medium text-gray-900">{smsConfig.from_number}</div>
                  </div>
                  
                  <button
                    onClick={() => {
                      const testPhone = prompt('Teléfono de prueba (+34XXXXXXXXX):');
                      if (testPhone) onTestSms(testPhone);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Probar Conexión
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Nota informativa */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">
          Información de Configuración
        </h4>
        <p className="text-sm text-blue-700">
          Para configurar los servicios de email y SMS, contacta con el administrador del sistema. 
          Se requieren credenciales de SMTP y Twilio para el funcionamiento completo.
        </p>
      </div>
    </div>
  );
};


export default Communication;
