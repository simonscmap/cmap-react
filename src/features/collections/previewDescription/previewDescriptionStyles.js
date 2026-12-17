import { makeStyles } from '@material-ui/core/styles';
import zIndex from '../../../enums/zIndex';

export const usePreviewDescriptionStyles = makeStyles((theme) => ({
  dialogPaper: {
    width: '90%',
    maxWidth: '100vw',
    maxHeight: '100vh',
    backgroundColor: 'rgb(24, 69, 98)',
  },
  dialogRoot: {
    zIndex: `${zIndex.MUI_DIALOG} !important`,
  },
  dialogTitle: {
    paddingBottom: theme.spacing(1),
    paddingTop: theme.spacing(2),
    paddingRight: theme.spacing(6),
  },
  closeButton: {
    position: 'absolute',
    right: theme.spacing(1),
    top: theme.spacing(1),
    color: theme.palette.grey[500],
  },
  dialogContent: {
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(2),
  },
  dialogActions: {
    padding: theme.spacing(2),
    paddingTop: theme.spacing(1),
    gap: theme.spacing(1),
  },
  headerSection: {
    marginBottom: theme.spacing(3),
  },
  descriptionBox: {
    paddingLeft: theme.spacing(2),
    marginTop: theme.spacing(2),
    '& a': {
      color: theme.palette.primary.light,
    },
    '& a:hover, & a:focus': {
      color: theme.palette.primary.main,
    },
  },
  description: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: '0.95rem',
    lineHeight: 1.6,
    // fontStyle: 'italic',
  },
}));
