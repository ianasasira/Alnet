import * as DialogPrimitive from '@radix-ui/react-dialog'
import {X} from 'lucide-react'
import type {ComponentProps} from 'react'

// Local shadcn/ui dialog primitives, styled with the ALNet theme.
export function Dialog(props:ComponentProps<typeof DialogPrimitive.Root>){
 return <DialogPrimitive.Root {...props}/>
}
export function DialogTitle(props:ComponentProps<typeof DialogPrimitive.Title>){
 return <DialogPrimitive.Title data-slot="dialog-title" {...props}/>
}
export function DialogContent({children,...props}:ComponentProps<typeof DialogPrimitive.Content>){
 return <DialogPrimitive.Portal>
  <DialogPrimitive.Overlay data-slot="dialog-overlay" className="overlay"/>
  <DialogPrimitive.Content data-slot="dialog-content" className="modal" {...props}>{children}</DialogPrimitive.Content>
 </DialogPrimitive.Portal>
}
export function DialogClose(){
 return <DialogPrimitive.Close data-slot="dialog-close" className="icon" aria-label="Close"><X size={19}/></DialogPrimitive.Close>
}
