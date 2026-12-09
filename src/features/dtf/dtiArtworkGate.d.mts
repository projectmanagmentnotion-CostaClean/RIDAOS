type DtiArtworkAcceptance = {
  clientAccepted?: boolean
  designerHelpRequested?: boolean
}

export function dtiArtworkCanEnterCart(file: File | null, acceptance: DtiArtworkAcceptance | null): boolean
export function dtiArtworkFileWasAccepted(file: File | null, acceptedFile: File | null): boolean
export function dtiArtworkReferenceCanBeConfirmed(status: string | null | undefined, approvalChecked: boolean): boolean
export function dtiOrderCanRetryArtwork(status: string | null | undefined): boolean
