export function getCmsZonePage(zones, requestedPage, pageSize = 8) {
  const pageCount = Math.max(1, Math.ceil(zones.length / pageSize))
  const currentPage = Math.max(0, Math.min(requestedPage, pageCount - 1))

  return {
    currentPage,
    pageCount,
    pageZones: zones.slice(currentPage * pageSize, (currentPage + 1) * pageSize),
    startIndex: currentPage * pageSize,
  }
}
