# Retro Toy Timeline

## Current State

The app currently allows:
- Admins to add new toys with name, year, manufacturer, series, description, and optional image upload
- Users to browse toys in a horizontal scrolling timeline
- Users to filter toys by decade (80s, 90s, 00s, 10s, 20s)
- Image upload via blob-storage with progress tracking

Backend capabilities:
- `createToy()` - Creates a new toy entry
- `getToys()` - Returns all toys in a year range
- `isAdmin()` - Checks if current user is admin
- No update or delete capabilities for toys

Frontend structure:
- `AdminPanel.tsx` - Contains add toy dialog with form and image upload
- `ToyCard.tsx` - Displays individual toy cards in the timeline
- `TimelineView.tsx` - Renders filtered/sorted toys
- Toys have optional `imageUrl` field (ExternalBlob type)

## Requested Changes (Diff)

### Add
- Backend: `updateToy()` method to modify existing toy entries including image
- Backend: `deleteToy()` method to remove toy entries
- Frontend: Edit toy dialog that pre-populates with existing toy data
- Frontend: Edit and delete action buttons on each toy card (visible only to admins)
- Frontend: Image update/removal capability in edit dialog
- React Query hooks for update and delete mutations

### Modify
- `ToyCard.tsx` - Add admin action buttons (edit/delete) with confirmation dialog for delete
- Backend type definitions - Add ToyId field to Toy interface so frontend can identify toys uniquely
- `useQueries.ts` - Add hooks for update and delete operations

### Remove
- None

## Implementation Plan

1. **Backend updates**:
   - Modify Toy type to include unique `id: ToyId` field
   - Add `updateToy(id: ToyId, name, year, manufacturer, description, series, imageUrl)` method
   - Add `deleteToy(id: ToyId)` method

2. **Frontend type regeneration**:
   - Backend generation will update `backend.d.ts` with new Toy interface and methods

3. **React Query hooks**:
   - Add `useUpdateToy()` hook in `useQueries.ts`
   - Add `useDeleteToy()` hook in `useQueries.ts`

4. **ToyCard enhancements**:
   - Add edit and delete icon buttons (visible only to admins)
   - Add confirmation AlertDialog for delete action
   - Pass toy ID to edit/delete handlers

5. **Edit dialog component**:
   - Create `EditToyDialog.tsx` or integrate into `AdminPanel.tsx`
   - Pre-populate form fields with existing toy data
   - Support image replacement (show current image, allow upload of new one)
   - Support image removal (clear button if image exists)
   - Handle update mutation with loading/error states

## UX Notes

- Edit and delete buttons appear as icon overlays on toy cards when user is admin
- Delete requires confirmation dialog to prevent accidental deletions
- Edit dialog shows current image thumbnail and allows replacement or removal
- Image upload progress shown during update just like during creation
- Success/error toasts for all operations
- Timeline automatically refreshes after update/delete via React Query cache invalidation
