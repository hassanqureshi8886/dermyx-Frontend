import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContextValue'
import Title from './Title';
import { shippingFeeFor } from '../utils/shipping';

const CartTotal = ({ discount = 0, couponCode = '', children = null }) => {

    const {currency,delivery_fee,delivery_fee_original,getCartAmount} = useContext(ShopContext);
    const subtotal = getCartAmount();
    const shipping = shippingFeeFor(subtotal, delivery_fee);
    const total = subtotal === 0 ? 0 : +(subtotal + shipping - discount).toFixed(2);

  return (
    <div className='w-full'>
      <div className='text-2xl'>
        <Title text1={'CART'} text2={'TOTALS'} />
      </div>

      <div className='flex flex-col gap-2 mt-2 text-sm'>
            <div className='flex justify-between'>
                <p>Subtotal</p>
                <p>{currency} {subtotal.toFixed(2)}</p>
            </div>
            <hr />
            {subtotal > 0 && (
                <>
                    <div className='flex justify-between'>
                        <p>Shipping Fee <span className='text-[10px] font-semibold uppercase tracking-wide text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 ml-1'>Limited Time Offer</span></p>
                        <p className={shipping === 0 ? 'font-semibold text-emerald-700' : ''}>
                            {shipping === 0
                                ? 'FREE'
                                : (
                                    <span className='flex items-center gap-2'>
                                        <span className='line-through text-gray-400'>{currency} {delivery_fee_original.toFixed(2)}</span>
                                        <span className='font-semibold text-gray-800'>{currency} {shipping.toFixed(2)}</span>
                                    </span>
                                )
                            }
                        </p>
                    </div>
                    <hr />
                </>
            )}
            {children}
            {discount > 0 && (
                <>
                    <div className='flex justify-between text-emerald-700'>
                        <p>Discount{couponCode ? ` (${couponCode})` : ''}</p>
                        <p>- {currency} {discount.toFixed(2)}</p>
                    </div>
                    <hr />
                </>
            )}
            <div className='flex justify-between'>
                <b>Total</b>
                <b>{currency} {total.toFixed(2)}</b>
            </div>
      </div>
    </div>
  )
}

export default CartTotal
