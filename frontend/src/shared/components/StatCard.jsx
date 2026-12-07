import { Card, CardContent, Typography, Box } from '@mui/material'

export default function StatCard({ title, value, caption, color = 'primary.main' }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
        <Typography variant="h4" sx={{ color, mb: 0.5 }}>{value}</Typography>
        {caption && <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>{caption}</Box>}
      </CardContent>
    </Card>
  )
}
