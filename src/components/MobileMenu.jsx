import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Icon from './ui/Icon';

export default function MobileMenu({ isOpen, onClose }) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  const menuVariants = {
    closed: {
      x: '100%',
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 40
      }
    },
    open: {
      x: 0,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 40
      }
    }
  };

  const backdropVariants = {
    closed: {
      opacity: 0,
      transition: {
        duration: 0.2
      }
    },
    open: {
      opacity: 1,
      transition: {
        duration: 0.2
      }
    }
  };

  const itemVariants = {
    closed: { opacity: 0, x: 20 },
    open: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.2
      }
    })
  };

  const navItems = user ? [
    { to: '/doctors', icon: 'user-group', label: 'Doctores' },
    { to: '/doctor', icon: 'chat-bubble-left-right', label: 'Consultar IA' },
    { to: '/vision', icon: 'camera', label: 'Análisis de Imágenes' },
    { to: '/ai-referrals', icon: 'arrow-right-circle', label: 'Referencias' },
    { to: '/community', icon: 'users', label: 'Comunidad' },
    { to: '/marketplace', icon: 'shopping-bag', label: 'Tienda' },
    { to: '/gamification', icon: 'trophy', label: 'Puntos' },
    ...(user.role === 'doctor' ? [{ to: '/doctor-panel', icon: 'clipboard-document-list', label: 'Panel Doctor' }] : [])
  ] : [
    { to: '/doctors', icon: 'user-group', label: 'Doctores' },
    { to: '/doctor', icon: 'chat-bubble-left-right', label: 'Consultar IA' },
    { to: '/pricing', icon: 'user-plus', label: 'Para Doctores' },
    { to: '/blog', icon: 'document-text', label: 'Blog' },
    { to: '/expert-qa', icon: 'chat-bubble-left-right', label: 'Preguntas' },
    { to: '/faq', icon: 'question-mark-circle', label: 'FAQ' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={backdropVariants}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden"
            aria-hidden="true"
          />

          {/* Mobile Menu Panel */}
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación móvil"
            className="fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl z-50 md:hidden overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-primary-500 to-primary-600 text-white p-6 pb-8 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Icon name="heart" size="md" className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Doctor.mx</h2>
                    <p className="text-xs text-primary-100">Tu salud en línea</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  aria-label="Cerrar menú"
                >
                  <Icon name="x-mark" size="md" className="text-white" />
                </button>
              </div>

              {/* User Info */}
              {user && (
                <div className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-lg">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Icon name="user" size="md" className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {user.user_metadata?.full_name || user.email}
                    </p>
                    <p className="text-xs text-primary-100">
                      {user.role === 'doctor' ? 'Doctor' : 'Paciente'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Links */}
            <nav className="p-4" role="navigation" aria-label="Navegación móvil">
              <div className="space-y-1">
                {user && (
                  <motion.div
                    custom={0}
                    variants={itemVariants}
                    initial="closed"
                    animate="open"
                  >
                    <Link
                      to="/dashboard"
                      onClick={onClose}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow-md hover:shadow-lg transition-all group"
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                        <Icon name="chart-bar" size="sm" className="text-white" />
                      </div>
                      <span className="flex-1">Dashboard</span>
                      <Icon name="chevron-right" size="sm" className="text-white/70 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </Link>
                  </motion.div>
                )}

                <div className="pt-2 pb-2">
                  <p className="px-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
                    Navegación
                  </p>
                  {navItems.map((item, index) => (
                    <motion.div
                      key={item.to}
                      custom={index + 1}
                      variants={itemVariants}
                      initial="closed"
                      animate="open"
                    >
                      <Link
                        to={item.to}
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors group"
                      >
                        <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                          <Icon name={item.icon} size="sm" className="text-neutral-600 group-hover:text-primary-600" />
                        </div>
                        <span className="flex-1">{item.label}</span>
                        <Icon name="chevron-right" size="sm" className="text-neutral-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </nav>

            {/* Bottom Actions */}
            <div className="sticky bottom-0 bg-white border-t border-neutral-200 p-4 space-y-2">
              {user ? (
                <motion.button
                  custom={navItems.length + 1}
                  variants={itemVariants}
                  initial="closed"
                  animate="open"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Icon name="arrow-right-on-rectangle" size="sm" />
                  <span>Cerrar Sesión</span>
                </motion.button>
              ) : (
                <>
                  <motion.div
                    custom={navItems.length + 1}
                    variants={itemVariants}
                    initial="closed"
                    animate="open"
                  >
                    <Link
                      to="/login"
                      onClick={onClose}
                      className="flex items-center justify-center gap-3 w-full px-4 py-3 text-sm font-medium text-neutral-700 hover:text-primary-600 bg-neutral-100 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <Icon name="arrow-right-on-rectangle" size="sm" />
                      <span>Iniciar Sesión</span>
                    </Link>
                  </motion.div>
                  <motion.div
                    custom={navItems.length + 2}
                    variants={itemVariants}
                    initial="closed"
                    animate="open"
                  >
                    <Link
                      to="/register"
                      onClick={onClose}
                      className="flex items-center justify-center gap-3 w-full px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-lg shadow-md hover:shadow-lg transition-all"
                    >
                      <Icon name="user-plus" size="sm" />
                      <span>Registrarse</span>
                    </Link>
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}







