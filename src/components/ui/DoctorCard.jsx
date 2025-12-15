import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import Avatar from './Avatar';
import Button from './Button';
import Badge from './Badge';

/**
 * Premium Doctor Card Component - Doctoralia quality
 * Features:
 * - Avatar with online indicator
 * - Star rating with half-stars
 * - Specialty badges
 * - Price display with insurance info
 * - Quick action buttons
 * - Verified badge with animation
 * - Hover lift effect
 */
const DoctorCard = ({
  doctor,
  variant = 'default', // 'default' | 'compact' | 'featured'
  showActions = true,
  onBookClick,
  onProfileClick,
  className = '',
}) => {
  const {
    user_id,
    full_name,
    specialties = [],
    rating_avg,
    review_count,
    consultation_price,
    location,
    avatar_url,
    verification_status,
    is_online,
    next_available,
    bio,
  } = doctor;

  // Format price
  const formatPrice = (price) => {
    if (!price) return 'Consultar precio';
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Format specialty
  const formatSpecialty = (specialty) => {
    if (!specialty) return '';
    return specialty.charAt(0).toUpperCase() + specialty.slice(1).toLowerCase();
  };

  // Render star rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Icon key={i} name="star" size="sm" className="text-warning-500 fill-warning-500" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Icon key={i} name="star-half" size="sm" className="text-warning-500 fill-warning-500" />
        );
      } else {
        stars.push(
          <Icon key={i} name="star" size="sm" className="text-neutral-300" />
        );
      }
    }
    return stars;
  };

  // Compact variant
  if (variant === 'compact') {
    return (
      <div 
        className={`
          group bg-white rounded-xl border border-neutral-200/60
          shadow-card hover:shadow-card-hover
          hover:-translate-y-0.5 hover:border-primary-200
          transition-all duration-200 cursor-pointer
          p-4
          ${className}
        `.trim().replace(/\s+/g, ' ')}
        onClick={() => onProfileClick?.(doctor)}
      >
        <div className="flex items-center gap-3">
          <Avatar
            src={avatar_url}
            name={full_name}
            size="md"
            status={is_online ? 'online' : undefined}
          />
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-neutral-900 truncate">
              {full_name}
            </h3>
            <p className="text-sm text-neutral-500 truncate">
              {specialties[0] && formatSpecialty(specialties[0])}
            </p>
          </div>
          
          {rating_avg && (
            <div className="flex items-center gap-1">
              <Icon name="star" size="sm" className="text-warning-500 fill-warning-500" />
              <span className="text-sm font-medium">{rating_avg.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Featured variant
  if (variant === 'featured') {
    return (
      <div 
        className={`
          group bg-gradient-to-br from-primary-50 via-white to-accent-50
          rounded-2xl border-2 border-primary-200
          shadow-lg hover:shadow-xl
          hover:-translate-y-1
          transition-all duration-200
          overflow-hidden
          ${className}
        `.trim().replace(/\s+/g, ' ')}
      >
        {/* Featured badge */}
        <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white text-xs font-medium px-3 py-1 text-center">
          ⭐ Doctor Destacado
        </div>
        
        <div className="p-6">
          <div className="flex gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar
                src={avatar_url}
                name={full_name}
                size="xl"
                status={is_online ? 'online' : undefined}
                ring
                ringColor="primary"
              />
              {verification_status === 'verified' && (
                <div className="absolute -bottom-1 -right-1 bg-success-500 text-white rounded-full p-1">
                  <Icon name="check" size="xs" />
                </div>
              )}
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {full_name}
                  </h3>
                  <p className="text-primary-600 font-medium">
                    {specialties[0] && formatSpecialty(specialties[0])}
                  </p>
                </div>
                
                {consultation_price && (
                  <div className="text-right">
                    <p className="text-lg font-bold text-neutral-900">
                      {formatPrice(consultation_price)}
                    </p>
                    <p className="text-xs text-neutral-500">por consulta</p>
                  </div>
                )}
              </div>
              
              {/* Rating */}
              {rating_avg && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex">{renderStars(rating_avg)}</div>
                  <span className="text-sm font-medium text-neutral-700">
                    {rating_avg.toFixed(1)}
                  </span>
                  {review_count && (
                    <span className="text-sm text-neutral-500">
                      ({review_count} opiniones)
                    </span>
                  )}
                </div>
              )}
              
              {/* Bio excerpt */}
              {bio && (
                <p className="mt-3 text-sm text-neutral-600 line-clamp-2">
                  {bio}
                </p>
              )}
            </div>
          </div>
          
          {/* Actions */}
          {showActions && (
            <div className="flex gap-3 mt-4 pt-4 border-t border-neutral-200">
              <Button
                variant="primary"
                size="md"
                icon="calendar"
                onClick={() => onBookClick?.(doctor)}
                className="flex-1"
              >
                Agendar Cita
              </Button>
              <Button
                variant="secondary"
                size="md"
                icon="user"
                onClick={() => onProfileClick?.(doctor)}
              >
                Ver Perfil
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div 
      className={`
        group bg-white rounded-2xl border border-neutral-200/60
        shadow-card hover:shadow-card-hover
        hover:-translate-y-0.5 hover:border-primary-200
        transition-all duration-200
        overflow-hidden
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      <div className="p-6">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <Avatar
              src={avatar_url}
              name={full_name}
              size="xl"
              status={is_online ? 'online' : undefined}
            />
            {verification_status === 'verified' && (
              <div className="absolute -bottom-1 -right-1 bg-success-500 text-white rounded-full p-1 shadow-sm">
                <Icon name="check" size="xs" />
              </div>
            )}
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Name and verified badge */}
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-neutral-900 truncate">
                {full_name}
              </h3>
              {verification_status === 'verified' && (
                <Badge variant="success" size="sm">
                  <Icon name="shield-check" size="xs" className="mr-1" />
                  Verificado
                </Badge>
              )}
            </div>
            
            {/* Specialty */}
            <p className="text-primary-600 font-medium mb-2">
              {specialties[0] && formatSpecialty(specialties[0])}
              {specialties.length > 1 && (
                <span className="text-neutral-400 font-normal">
                  {' '}+{specialties.length - 1} más
                </span>
              )}
            </p>
            
            {/* Rating */}
            {rating_avg ? (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">{renderStars(rating_avg)}</div>
                <span className="text-sm font-medium text-neutral-700">
                  {rating_avg.toFixed(1)}
                </span>
                {review_count && (
                  <span className="text-sm text-neutral-500">
                    ({review_count} opiniones)
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 mb-3 text-sm text-neutral-500">
                <Icon name="star" size="sm" className="text-neutral-300" />
                <span>Nuevo en la plataforma</span>
              </div>
            )}
            
            {/* Location */}
            {location && (
              <div className="flex items-center gap-1.5 text-sm text-neutral-600 mb-3">
                <Icon name="map-pin" size="sm" className="text-neutral-400" />
                <span className="truncate">{location}</span>
              </div>
            )}
            
            {/* Next available */}
            {next_available && (
              <div className="flex items-center gap-1.5 text-sm text-success-600 mb-3">
                <Icon name="clock" size="sm" />
                <span>Disponible: {next_available}</span>
              </div>
            )}
            
            {/* Price */}
            {consultation_price && (
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-neutral-900">
                  {formatPrice(consultation_price)}
                </span>
                <span className="text-xs text-neutral-500">por consulta</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Actions */}
        {showActions && (
          <div className="flex gap-3 mt-4 pt-4 border-t border-neutral-100">
            <Button
              variant="primary"
              size="md"
              icon="calendar"
              onClick={() => onBookClick?.(doctor)}
              className="flex-1"
            >
              Agendar Cita
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => onProfileClick?.(doctor)}
            >
              Ver Perfil
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Doctor Card Grid - Responsive grid layout for doctor cards
 */
export const DoctorCardGrid = ({ children, className = '' }) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
    {children}
  </div>
);

/**
 * Doctor Card List - List layout for doctor cards
 */
export const DoctorCardList = ({ children, className = '' }) => (
  <div className={`space-y-4 ${className}`}>
    {children}
  </div>
);

export default DoctorCard;
