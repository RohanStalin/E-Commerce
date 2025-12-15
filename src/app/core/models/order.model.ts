export interface OrderItemDTO {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  images: string[];
}

export interface OrderDTO {
  orderId: number;
  userEmail: string;
  totalPrice: number;
  status: string;
  createdAt: string;

  shippedAt?: string;
  deliveredAt?: string;


  paymentStatus: string;

  returnStatus?: string;
  returnReason?: string;

  items: OrderItemDTO[];
  shippingAddress: any;
}
