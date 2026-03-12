export type EventStatus = "active" | "past" | "declined";

export interface Event {
  id: string;
  organizerId?: string;
  isOrganizer?: boolean;
  title: string;
  shortDescription: string;
  description: string;
  startDate: string;
  endDate: string;
  imageUrl: string;
  participantsCount: number;
  participantsLimit?: number;
  status: EventStatus;
  paymentInfo?: string;
  userParticipating: boolean;
  location?: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
  tags?: string[];
  averageRating?: number;
  totalReviews?: number;
  /** Горящее событие: 72ч до начала, 50%+ заполнено или платное продвижение */
  isHot?: boolean;
  fillPercent?: number;
}

export interface EventsApiError {
  message?: string;
}
